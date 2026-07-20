import React, { useState } from 'react'
import { FiTrash2, FiDownload, FiSearch } from 'react-icons/fi'
import toast from 'react-hot-toast'

const demoSubs = [
  { id: 1, email: 'ayesha@example.com', date: '2026-07-01' },
  { id: 2, email: 'sara.ahmed@gmail.com', date: '2026-07-02' },
  { id: 3, email: 'fatima.r@hotmail.com', date: '2026-07-03' },
  { id: 4, email: 'hira.baig@email.com', date: '2026-07-04' },
  { id: 5, email: 'maryam.ali@gmail.com', date: '2026-07-05' },
]

export default function AdminSubscribers() {
  const [subs, setSubs] = useState(demoSubs)
  const [search, setSearch] = useState('')

  const filtered = subs.filter(s => s.email.toLowerCase().includes(search.toLowerCase()))

  const handleDelete = (id) => {
    if (!window.confirm('Remove subscriber?')) return
    setSubs(ss => ss.filter(s => s.id !== id))
    toast.success('Subscriber removed')
  }

  const handleExport = () => {
    const csv = ['Email,Date', ...subs.map(s => `${s.email},${s.date}`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'subscribers.csv'; a.click()
    toast.success('Subscribers exported!')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-serif text-3xl text-white">Subscribers</h1><p className="font-sans text-sm text-gray-500 mt-1">{subs.length} email subscribers</p></div>
        <button onClick={handleExport} className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 font-sans font-medium px-4 py-2.5 rounded-xl text-sm transition-all">
          <FiDownload size={15} /> Export CSV
        </button>
      </div>

      <div className="relative mb-5">
        <FiSearch className="absolute left-3.5 top-3 text-gray-500" size={15} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search subscribers..."
          className="w-full max-w-sm bg-gray-900 border border-gray-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-plum transition-all" />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-gray-800">{['#', 'Email', 'Subscribed On', 'Action'].map(h => <th key={h} className="text-left px-5 py-3 font-sans text-xs text-gray-500 uppercase tracking-widest">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-800/50">
            {filtered.map((sub, i) => (
              <tr key={sub.id} className="hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-3 font-sans text-xs text-gray-600">{i + 1}</td>
                <td className="px-5 py-3 font-sans text-sm text-white">{sub.email}</td>
                <td className="px-5 py-3 font-sans text-xs text-gray-400">{sub.date}</td>
                <td className="px-5 py-3">
                  <button onClick={() => handleDelete(sub.id)} className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"><FiTrash2 size={13} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-10 font-sans text-sm text-gray-600">No subscribers found</div>}
      </div>
    </div>
  )
}



