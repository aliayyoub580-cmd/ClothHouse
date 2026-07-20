import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { FiCalendar, FiDollarSign, FiPercent, FiRefreshCw, FiTrendingUp } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'

const formatMoney = (value) => `PKR ${Number(value || 0).toLocaleString()}`
const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`

const filters = [
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'Last Month', value: 'last_month' },
  { label: 'Custom', value: 'custom' },
]

const SummaryCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color} mb-4`}>
      <Icon size={18} />
    </div>
    <p className="font-serif text-3xl text-white font-semibold">{value}</p>
    <p className="font-sans text-xs text-gray-500 uppercase tracking-widest mt-1">{label}</p>
  </div>
)

export default function AdminProfitAnalytics() {
  const [filter, setFilter] = useState('month')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [data, setData] = useState({
    totalRevenue: 0,
    totalCost: 0,
    totalProfit: 0,
    profitMargin: 0,
    skippedItemsWithoutCost: 0,
    products: [],
  })
  const [loading, setLoading] = useState(true)

  const params = useMemo(() => {
    const next = { filter }
    if (filter === 'custom') {
      next.startDate = startDate
      next.endDate = endDate
    }
    return next
  }, [filter, startDate, endDate])

  const loadProfit = async () => {
    if (filter === 'custom' && (!startDate || !endDate)) {
      return toast.error('Select both start and end dates')
    }

    setLoading(true)
    try {
      const { data: analytics } = await axios.get('/api/admin/stats/profit', { params })
      setData(analytics)
    } catch (err) {
      toast.error('Unable to load profit analytics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (filter !== 'custom') loadProfit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter])

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
        <h1 className="font-serif text-3xl text-white mb-1">Profit Analytics</h1>
        <p className="font-sans text-sm text-gray-500">
          Revenue, cost, profit, and per-product margins from confirmed paid orders.
        </p>
      </motion.div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`px-4 py-2 rounded-full text-xs font-sans font-semibold transition-all ${
                  filter === item.value
                    ? 'bg-plum text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filter === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3">
              <label className="block">
                <span className="block font-sans text-xs text-gray-500 mb-1.5 uppercase tracking-widest">Start Date</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-plum"
                />
              </label>
              <label className="block">
                <span className="block font-sans text-xs text-gray-500 mb-1.5 uppercase tracking-widest">End Date</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-plum"
                />
              </label>
              <button
                onClick={loadProfit}
                className="flex items-center justify-center gap-2 bg-plum hover:bg-plum-light text-white px-4 py-2.5 rounded-xl text-sm font-sans font-semibold self-end"
              >
                <FiCalendar size={15} /> Apply
              </button>
            </div>
          )}

          {filter !== 'custom' && (
            <button onClick={loadProfit} className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 px-4 py-2.5 rounded-xl text-sm font-sans transition-all">
              <FiRefreshCw size={15} /> Refresh
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <SummaryCard icon={FiTrendingUp} label="Total Revenue" value={formatMoney(data.totalRevenue)} color="bg-blue-500/20 text-blue-400" />
        <SummaryCard icon={FiDollarSign} label="Total Cost" value={formatMoney(data.totalCost)} color="bg-orange-500/20 text-orange-400" />
        <SummaryCard icon={FiDollarSign} label="Total Profit" value={formatMoney(data.totalProfit)} color="bg-emerald-500/20 text-emerald-400" />
        <SummaryCard icon={FiPercent} label="Profit Margin" value={formatPercent(data.profitMargin)} color="bg-plum/20 text-plum-light" />
      </div>

      {data.skippedItemsWithoutCost > 0 && (
        <div className="mb-6 rounded-xl border border-orange-500/25 bg-orange-500/10 px-4 py-3">
          <p className="font-sans text-sm text-orange-300">
            {Number(data.skippedItemsWithoutCost).toLocaleString()} sold item(s) were not counted because neither a saved purchase price snapshot nor the current product cost price is available. Add a cost price to the product, then refresh analytics.
          </p>
        </div>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800">
          <h2 className="font-sans font-semibold text-white text-sm">Profit Per Product</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px]">
            <thead>
              <tr className="border-b border-gray-800">
                {['Product', 'Units Sold', 'Selling Price', 'Purchase Price', 'Revenue', 'Cost', 'Profit', 'Margin'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-sans text-xs text-gray-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {loading ? (
                <tr><td colSpan="8" className="px-5 py-10 text-center text-sm text-gray-500">Loading profit analytics...</td></tr>
              ) : data.products.length === 0 ? (
                <tr><td colSpan="8" className="px-5 py-10 text-center text-sm text-gray-500">No confirmed paid sales found for this period.</td></tr>
              ) : data.products.map((product) => (
                <tr key={product.product_id || product.product_name} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.product_image || 'https://placehold.co/96x96/111827/774099?text=GW'}
                        alt={product.product_name}
                        className="w-12 h-12 rounded-lg bg-gray-800 object-contain p-1"
                      />
                      <span className="font-sans text-sm text-white font-medium line-clamp-2">{product.product_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-sans text-sm text-gray-300">{Number(product.units_sold || 0).toLocaleString()}</td>
                  <td className="px-5 py-3 font-sans text-sm text-gray-300">{formatMoney(product.selling_price)}</td>
                  <td className="px-5 py-3 font-sans text-sm text-gray-300">{formatMoney(product.purchase_price)}</td>
                  <td className="px-5 py-3 font-sans text-sm text-blue-400">{formatMoney(product.total_revenue)}</td>
                  <td className="px-5 py-3 font-sans text-sm text-orange-400">{formatMoney(product.total_cost)}</td>
                  <td className="px-5 py-3 font-sans text-sm text-emerald-400 font-semibold">{formatMoney(product.total_profit)}</td>
                  <td className="px-5 py-3 font-sans text-sm text-plum-light font-semibold">{formatPercent(product.profit_margin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
