const express = require('express')
const fs = require('fs')
const path = require('path')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const upload = require('../middleware/upload')
const supabase = require('../lib/supabase')
const demoProducts = require('../data/demoProducts')

const ONLINE_PAYMENT_METHODS = ['jazzcash', 'easypaisa', 'bank_transfer']
const PAYMENT_METHODS = [...ONLINE_PAYMENT_METHODS, 'cash_on_delivery']
const ORDER_STATUSES = ['Pending', 'Payment Review', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const PAYMENT_STATUSES = ['Pending', 'Under Review', 'Verified', 'Rejected', 'Pending Collection', 'Collected']
const SHIPPING_METHODS = {
  tcs_express: { name: 'TCS Express', price: 350 },
  mp_courier: { name: 'M&P Courier', price: 280 },
  pakistan_post: { name: 'Pakistan Post (PostEx)', price: 220 },
}

const formatOrder = (order) => ({
  ...order,
  items: order.order_items || order.items || [],
})

const stripOrderCostFields = (order) => {
  const formatted = formatOrder(order)
  const { order_items, ...rest } = formatted
  return {
    ...rest,
    items: formatted.items.map(({ purchase_price, cost_price, ...item }) => item),
  }
}

const isUuid = (value) =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)

const cleanTrackingId = (trackingId) => String(trackingId || '').trim()

const hydrateOrderItems = async (order) => {
  const items = order.order_items || order.items || []
  const productIds = [...new Set(items.map((item) => item.product_id).filter(Boolean))]
  if (productIds.length === 0) return formatOrder(order)

  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, image, slug')
    .in('id', productIds)

  if (error) {
    console.error('Unable to hydrate order item products:', error)
    return formatOrder(order)
  }

  const productMap = new Map((products || []).map((product) => [product.id, product]))
  return {
    ...order,
    items: items.map((item) => ({
      ...item,
      product: productMap.get(item.product_id) || null,
      product_image: productMap.get(item.product_id)?.image || null,
    })),
  }
}

const getProductId = (item) => {
  const value = item?.product_id ?? item?.id
  const productId = Number(value)
  return Number.isSafeInteger(productId) && productId > 0 ? productId : null
}

const fetchProductSnapshots = async (productIds) => {
  let { data, error } = await supabase
    .from('products')
    .select('id, name, price, discount_price, cost_price')
    .in('id', productIds)

  // Older installations may not have the optional cost_price migration yet.
  // It must not prevent checkout; cost defaults to zero until the migration runs.
  if (error && /cost_price|schema cache/i.test(`${error.message || ''} ${error.details || ''} ${error.hint || ''}`)) {
    const fallback = await supabase
      .from('products')
      .select('id, name, price, discount_price')
      .in('id', productIds)
    data = fallback.data
    error = fallback.error
  }

  if (error) throw error

  // The storefront intentionally displays demo products when the products
  // table is empty. Accept only exact, server-owned demo records in that case.
  if ((data || []).length === 0) {
    const { count, error: countError } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
    if (countError) throw countError

    if (count === 0) {
      const requestedIds = new Set(productIds)
      data = demoProducts
        .filter((product) => requestedIds.has(product.id))
        .map((product) => ({ ...product, is_demo: true, cost_price: 0 }))
    }
  }

  return new Map((data || []).map((product) => [Number(product.id), product]))
}

const uploadPaymentProof = async (file) => {
  if (!file) return null

  const safeName = file.originalname.replace(/[^\w.\-]+/g, '_')
  const filename = `${Date.now()}-${safeName}`
  try {
    const { data, error } = await supabase.storage
      .from('payment-proofs')
      .upload(filename, file.buffer, { contentType: file.mimetype, upsert: true })

    if (error) throw error
    const { data: publicData } = supabase.storage.from('payment-proofs').getPublicUrl(data.path || filename)
    return publicData.publicUrl
  } catch (err) {
    console.error('Supabase payment proof upload failed, saving locally:', err.message || err)
    const uploadDir = path.join(__dirname, '..', 'uploads', 'payment-proofs')
    fs.mkdirSync(uploadDir, { recursive: true })
    fs.writeFileSync(path.join(uploadDir, filename), file.buffer)
    return `/uploads/payment-proofs/${filename}`
  }
}

const fetchOrder = async (id) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .single()

  if (error) throw error
  return hydrateOrderItems(data)
}

// Place order (public checkout)
router.post('/', upload.single('payment_proof'), async (req, res) => {
  try {
    const {
      customer_name,
      phone,
      email,
      user_id,
      address,
      city,
      payment_method,
      shipping_method,
      order_notes,
      items,
    } = req.body

    if (!customer_name || !phone || !address || !city || !payment_method) {
      return res.status(400).json({ message: 'Missing required customer or payment fields' })
    }

    if (!PAYMENT_METHODS.includes(payment_method)) {
      return res.status(400).json({ message: 'Invalid payment method' })
    }

    const selectedShipping = SHIPPING_METHODS[shipping_method]
    if (!selectedShipping) {
      return res.status(400).json({ message: 'Please select a valid delivery method' })
    }

    const needsProof = ONLINE_PAYMENT_METHODS.includes(payment_method)
    if (needsProof && !req.file) {
      return res.status(400).json({ message: 'Payment proof screenshot is required for online payments.' })
    }

    const parsedItems = typeof items === 'string' ? JSON.parse(items || '[]') : items || []
    if (!Array.isArray(parsedItems) || parsedItems.length === 0) {
      return res.status(400).json({ message: 'Your order must include at least one product.' })
    }

    const productIds = parsedItems.map(getProductId)
    if (productIds.some((productId) => productId === null)) {
      return res.status(400).json({ message: 'One or more cart products are invalid. Please remove them and add them again.' })
    }

    const uniqueProductIds = [...new Set(productIds)]
    const productSnapshots = await fetchProductSnapshots(uniqueProductIds)
    const calculatedSubtotal = parsedItems.reduce((sum, item) => {
      const product = productSnapshots.get(getProductId(item))
      if (!product) return sum
      const price = Number(product.discount_price ?? product.price ?? 0)
      const quantity = Math.max(1, Number(item.quantity) || 1)
      return sum + (price * quantity)
    }, 0)

    if (calculatedSubtotal <= 0 || productSnapshots.size !== uniqueProductIds.length) {
      return res.status(400).json({ message: 'One or more cart products are invalid' })
    }

    const calculatedTotal = calculatedSubtotal + selectedShipping.price

    const paymentProofUrl = await uploadPaymentProof(req.file)
    const orderId = `GW-${Date.now()}`
    const paymentStatus = needsProof ? 'Under Review' : 'Pending Collection'
    const orderStatus = needsProof ? 'Payment Review' : 'Pending'

    const orderPayload = {
      id: orderId,
      customer_name: customer_name.trim(),
      phone: phone.trim(),
      email: email ? email.trim().toLowerCase() : null,
      address: address.trim(),
      city: city.trim(),
      payment_method,
      shipping_method,
      order_notes: order_notes || '',
      subtotal: calculatedSubtotal,
      shipping: selectedShipping.price,
      total: calculatedTotal,
      payment_proof_url: paymentProofUrl,
      status: orderStatus,
      payment_status: paymentStatus,
      payment_rejection_reason: null,
      tracking_id: null,
    }

    if (isUuid(user_id)) orderPayload.user_id = user_id

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert([orderPayload])
      .select()
      .single()

    if (orderError) throw orderError

    const orderItems = parsedItems.map((item) => {
      const cartProductId = getProductId(item)
      const product = cartProductId ? productSnapshots.get(cartProductId) : null
      // Demo products do not have a products-table row, so the nullable FK
      // must remain null while the immutable name and price are snapshotted.
      const productId = product?.is_demo ? null : cartProductId
      const sellingPrice = product
        ? Number(product.discount_price ?? product.price ?? 0)
        : Number(item.price) || 0

      return {
        order_id: orderData.id,
        product_id: productId,
        product_name: product?.name || item.product_name || item.name || '',
        quantity: Number(item.quantity || item.qty) || 1,
        price: sellingPrice,
        purchase_price: Number(product?.cost_price || item.purchase_price || item.cost_price || 0),
        selected_size: item.selected_size || item.size || null,
        selected_color: item.selected_color || item.color || null,
      }
    })

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
    if (itemsError) throw itemsError

    const freshOrder = await fetchOrder(orderData.id)
    res.status(201).json({ success: true, order: stripOrderCostFields(freshOrder) })
  } catch (err) {
    console.error('Failed to place order:', err)
    const isDatabaseAuthError = err?.status === 401 || err?.code === 'PGRST301' || /invalid api key|unauthorized/i.test(err?.message || '')
    const isDatabaseUnavailable = isDatabaseAuthError || /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(
      `${err?.message || ''} ${err?.details || ''}`
    )

    res.status(isDatabaseUnavailable ? 503 : 500).json({
      message: isDatabaseUnavailable
        ? 'Ordering is temporarily unavailable because the database service could not be reached. Please contact support.'
        : 'Failed to place order. Please try again or contact support.',
      detail: process.env.NODE_ENV === 'production' ? undefined : err.message,
    })
  }
})

// Customer order history (demo auth uses email; real Supabase users can also pass user_id UUID)
router.get('/customer', async (req, res) => {
  try {
    const { email, user_id } = req.query
    let query = supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false })

    if (isUuid(user_id)) {
      query = query.eq('user_id', user_id)
    } else if (email) {
      query = query.eq('email', String(email).trim().toLowerCase())
    } else {
      return res.status(400).json({ message: 'Missing customer identifier' })
    }

    const { data, error } = await query
    if (error) throw error
    const orders = await Promise.all((data || []).map(async (order) => stripOrderCostFields(await hydrateOrderItems(order))))
    res.json(orders)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to load customer orders' })
  }
})

// Guest order tracking: requires order ID + phone number
router.post('/track', async (req, res) => {
  try {
    const { order_id, phone } = req.body
    if (!order_id || !phone) {
      return res.status(400).json({ message: 'Order ID and phone number are required' })
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', String(order_id).trim())
      .eq('phone', String(phone).trim())
      .maybeSingle()

    if (error) throw error
    if (!data) return res.status(404).json({ message: 'No order found for this Order ID and phone number.' })

    const order = stripOrderCostFields(await hydrateOrderItems(data))
    res.json({ success: true, order })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to track order' })
  }
})

// Get all payment records (admin)
router.get('/payments', adminAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('id, customer_name, phone, email, payment_method, payment_proof_url, payment_status, payment_rejection_reason, total, status, tracking_id, created_at, updated_at')
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to load payments' })
  }
})

// Get all orders (admin)
router.get('/', adminAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json((data || []).map(formatOrder))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to load orders' })
  }
})

// Update order status, payment status, tracking, and rejection reason (admin)
router.patch('/:id/status', adminAuth, async (req, res) => {
  try {
    const { status, payment_status, tracking_id, payment_rejection_reason } = req.body
    const updates = { updated_at: new Date().toISOString() }

    if (status !== undefined) {
      if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid order status' })
      updates.status = status
    }

    if (payment_status !== undefined) {
      if (!PAYMENT_STATUSES.includes(payment_status)) return res.status(400).json({ message: 'Invalid payment status' })
      updates.payment_status = payment_status
      if (payment_status !== 'Rejected') updates.payment_rejection_reason = null
    }

    if (payment_status === 'Rejected') {
      const reason = String(payment_rejection_reason || '').trim()
      if (!reason) return res.status(400).json({ message: 'Rejection reason is required' })
      updates.payment_rejection_reason = reason
    }

    if (tracking_id !== undefined) {
      const cleaned = cleanTrackingId(tracking_id)
      if (cleaned && cleaned.length < 4) return res.status(400).json({ message: 'Tracking ID must be at least 4 characters' })
      updates.tracking_id = cleaned || null
    }

    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', req.params.id)
      .select('*, order_items(*)')
      .single()

    if (error) throw error
    res.json({ success: true, order: formatOrder(data) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to update order' })
  }
})

// Guest cancellation: requires matching order ID + phone and only early statuses
router.patch('/:id/cancel', async (req, res) => {
  try {
    const { phone } = req.body
    if (!phone) return res.status(400).json({ message: 'Phone number is required to cancel this order' })

    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', req.params.id)
      .eq('phone', String(phone).trim())
      .maybeSingle()

    if (fetchError) throw fetchError
    if (!order) return res.status(404).json({ message: 'No matching order found' })

    if (!['Pending', 'Payment Review'].includes(order.status)) {
      return res.status(409).json({ message: 'This order can no longer be cancelled because it has already been confirmed or processed.' })
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'Cancelled', updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('phone', String(phone).trim())
      .select('*, order_items(*)')
      .single()

    if (error) throw error
    const updated = stripOrderCostFields(await hydrateOrderItems(data))
    res.json({ success: true, order: updated })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to cancel order' })
  }
})

// Delete order (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('orders').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to delete order' })
  }
})

module.exports = router
