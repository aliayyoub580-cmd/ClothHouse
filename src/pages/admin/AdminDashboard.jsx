import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiPackage, FiShoppingBag, FiDollarSign, FiFileText, FiUsers, FiClock, FiTrendingUp, FiAlertCircle } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-amber-700/30 transition-all duration-200"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon size={18} />
      </div>
      <FiTrendingUp size={14} className="text-green-500" />
    </div>
    <p className="font-serif text-3xl font-semibold text-white mb-1">{value}</p>
    <p className="font-sans text-xs text-gray-500 uppercase tracking-widest">{label}</p>
  </motion.div>
)

const statusColor = {
  'Pending': 'bg-amber-900/20 text-amber-400',
  'Payment Review': 'bg-blue-500/20 text-blue-400',
  'Confirmed': 'bg-green-500/20 text-green-400',
  'Processing': 'bg-purple-500/20 text-purple-400',
  'Shipped': 'bg-cyan-500/20 text-cyan-400',
  'Delivered': 'bg-emerald-500/20 text-emerald-400',
  'Cancelled': 'bg-red-500/20 text-red-400',
}

export default function AdminDashboard() {
  const [data, setData] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    paymentReviewOrders: 0,
    blogPosts: 0,
    subscribers: 0,
    revenueThisMonth: 0,
    profitThisMonth: 0,
    recentOrders: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: statsData } = await axios.get('/api/admin/stats')
        setData(statsData)
      } catch (err) {
        toast.error('Failed to load dashboard statistics')
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const stats = [
    { icon: FiPackage, label: 'Total Products', value: data.totalProducts, color: 'bg-amber-900/20 text-amber-400', delay: 0.05 },
    { icon: FiShoppingBag, label: 'Total Orders', value: data.totalOrders, color: 'bg-blue-500/20 text-blue-500', delay: 0.1 },
    { icon: FiClock, label: 'Pending Orders', value: data.pendingOrders, color: 'bg-orange-500/20 text-orange-500', delay: 0.15 },
    { icon: FiAlertCircle, label: 'Payment Review', value: data.paymentReviewOrders, color: 'bg-purple-500/20 text-purple-500', delay: 0.2 },
    { icon: FiDollarSign, label: 'Total Profit This Month', value: `PKR ${(data.profitThisMonth || 0).toLocaleString()}`, color: 'bg-emerald-500/20 text-emerald-400', delay: 0.25 },
    { icon: FiFileText, label: 'Blog Posts', value: data.blogPosts, color: 'bg-cyan-500/20 text-cyan-500', delay: 0.3 },
    { icon: FiUsers, label: 'Subscribers', value: data.subscribers, color: 'bg-green-500/20 text-green-500', delay: 0.35 },
    { icon: FiTrendingUp, label: 'This Month', value: `PKR ${(data.revenueThisMonth || 0).toLocaleString()}`, color: 'bg-amber-900/20 text-amber-400', delay: 0.4 },
  ]

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="font-serif text-3xl text-white mb-1">Dashboard</h1>
        <p className="font-sans text-sm text-gray-500">Welcome back! Here's your store overview.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
          <h2 className="font-sans font-semibold text-white text-sm">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-sans text-amber-400 hover:text-amber-300">View All →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                {['Order ID', 'Customer', 'Total', 'Method', 'Status', 'Date'].map(h => (
                  <th key={h} className="text-left px-6 py-3 font-sans text-xs text-gray-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-sm text-gray-500">Loading recent orders...</td>
                </tr>
              ) : data.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-sm text-gray-500">No orders placed yet.</td>
                </tr>
              ) : data.recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4 font-sans text-sm text-amber-400 font-medium">{order.id}</td>
                  <td className="px-6 py-4 font-sans text-sm text-white">{order.customer_name}</td>
                  <td className="px-6 py-4 font-sans text-sm text-gray-300">PKR {Number(order.total || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 font-sans text-xs text-gray-400">{order.payment_method}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-sans px-2.5 py-1 rounded-full font-medium ${statusColor[order.status] || 'bg-gray-700 text-gray-300'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-sans text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
