const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

const PROFIT_ORDER_STATUSES = ['Confirmed', 'Processing', 'Shipped', 'Delivered']
const PROFIT_PAYMENT_STATUSES = ['Verified', 'Collected']

const money = (value) => Number(value || 0)
const hasSchemaError = (error) =>
  error && (
    error.code === '42703' ||
    /column .* does not exist/i.test(error.message || '') ||
    /schema cache/i.test(error.message || '')
  )

const startOfDay = (date) => {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

const endOfDay = (date) => {
  const next = new Date(date)
  next.setHours(23, 59, 59, 999)
  return next
}

const getRange = (filter = 'month', startDate, endDate) => {
  const now = new Date()
  let start
  let end

  if (filter === 'today') {
    start = startOfDay(now)
    end = endOfDay(now)
  } else if (filter === 'week') {
    start = startOfDay(now)
    start.setDate(now.getDate() - now.getDay())
    end = endOfDay(now)
  } else if (filter === 'last_month') {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999)
  } else if (filter === 'custom' && startDate && endDate) {
    start = startOfDay(new Date(startDate))
    end = endOfDay(new Date(endDate))
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
    end = endOfDay(now)
  }

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  }
}

const fetchProductMap = async (items) => {
  const productIds = [...new Set(items.map((item) => item.product_id).filter(Boolean))]
  if (productIds.length === 0) return new Map()

  const { data, error } = await supabase
    .from('products')
    .select('id, name, image, cost_price')
    .in('id', productIds)

  if (error) {
    if (hasSchemaError(error)) {
      throw new Error('Database migration required: add products.cost_price and order_items.purchase_price from supabase-schema.sql.')
    }
    console.error('Unable to load products for profit analytics:', error)
    return new Map()
  }

  return new Map((data || []).map((product) => [product.id, product]))
}

const getProfitAnalytics = async ({ filter = 'month', startDate, endDate } = {}) => {
  const { start, end } = getRange(filter, startDate, endDate)

  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, status, payment_status, created_at, order_items(*)')
    .gte('created_at', start)
    .lte('created_at', end)
    .in('status', PROFIT_ORDER_STATUSES)
    .in('payment_status', PROFIT_PAYMENT_STATUSES)

  if (error) throw error

  const allItems = (orders || []).flatMap((order) => order.order_items || [])
  const productMap = await fetchProductMap(allItems)
  const productTotals = new Map()

  let totalRevenue = 0
  let totalCost = 0
  let skippedItemsWithoutCost = 0

  allItems.forEach((item) => {
    const product = productMap.get(item.product_id) || {}
    const quantity = money(item.quantity)
    const sellingPrice = money(item.price)
    const snapshotPurchasePrice = money(item.purchase_price ?? item.cost_price)
    const currentProductCost = money(product.cost_price)
    const purchasePrice = snapshotPurchasePrice > 0 ? snapshotPurchasePrice : currentProductCost
    const hasKnownCost = purchasePrice > 0
    if (!hasKnownCost) {
      skippedItemsWithoutCost += quantity
      return
    }
    const revenue = sellingPrice * quantity
    const cost = purchasePrice * quantity
    const profit = revenue - cost
    const key = item.product_id || item.product_name || 'unknown'

    totalRevenue += revenue
    totalCost += cost

    const current = productTotals.get(key) || {
      product_id: item.product_id,
      product_name: item.product_name || product.name || 'Unknown Product',
      product_image: product.image || '',
      units_sold: 0,
      selling_price: sellingPrice,
      purchase_price: purchasePrice,
      total_revenue: 0,
      total_cost: 0,
      total_profit: 0,
      profit_margin: 0,
    }

    current.units_sold += quantity
    current.total_revenue += revenue
    current.total_cost += cost
    current.total_profit += profit
    current.selling_price = sellingPrice
    current.purchase_price = purchasePrice
    current.profit_margin = current.total_revenue > 0
      ? (current.total_profit / current.total_revenue) * 100
      : 0

    productTotals.set(key, current)
  })

  const totalProfit = totalRevenue - totalCost

  return {
    range: { start, end, filter },
    totalRevenue,
    totalCost,
    totalProfit,
    profitMargin: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0,
    skippedItemsWithoutCost,
    products: [...productTotals.values()].sort((a, b) => b.total_profit - a.total_profit),
  }
}

router.get('/', adminAuth, async (req, res) => {
  try {
    const [
      { count: totalProducts, error: errProd },
      { count: totalOrders, error: errOrd },
      { data: pendingOrdersData, error: errPend },
      { data: paymentReviewOrdersData, error: errRev },
      { count: blogPosts, error: errBlog },
      { count: subscribers, error: errSub },
      { data: ordersRevenue, error: errRevSum },
      { data: recentOrders, error: errRec },
    ] = await Promise.all([
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('id').eq('status', 'Pending'),
      supabase.from('orders').select('id').eq('status', 'Payment Review'),
      supabase.from('blogs').select('*', { count: 'exact', head: true }),
      supabase.from('subscribers').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('total, created_at').neq('status', 'Cancelled'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5),
    ])

    if (errProd) throw errProd
    if (errOrd) throw errOrd
    if (errPend) throw errPend
    if (errRev) throw errRev
    if (errBlog) throw errBlog
    if (errSub) throw errSub
    if (errRevSum) throw errRevSum
    if (errRec) throw errRec

    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    let revenueThisMonth = 0
    ;(ordersRevenue || []).forEach((order) => {
      if (new Date(order.created_at) >= startOfMonth) {
        revenueThisMonth += money(order.total)
      }
    })

    const profitAnalytics = await getProfitAnalytics({ filter: 'month' })

    res.json({
      totalProducts: totalProducts || 0,
      totalOrders: totalOrders || 0,
      pendingOrders: pendingOrdersData?.length || 0,
      paymentReviewOrders: paymentReviewOrdersData?.length || 0,
      blogPosts: blogPosts || 0,
      subscribers: subscribers || 0,
      revenueThisMonth,
      profitThisMonth: profitAnalytics.totalProfit,
      recentOrders: recentOrders || [],
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: err.message || 'Server error' })
  }
})

router.get('/profit', adminAuth, async (req, res) => {
  try {
    const analytics = await getProfitAnalytics({
      filter: req.query.filter || 'month',
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    })
    res.json(analytics)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: err.message || 'Unable to load profit analytics' })
  }
})

module.exports = router
