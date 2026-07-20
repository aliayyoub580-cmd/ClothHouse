import React, { useEffect, useState } from 'react'
import { FiPlus, FiTrash2, FiMoreVertical } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

export default function AdminCustomLines() {
  const [lines, setLines] = useState([])
  const [newLine, setNewLine] = useState('')
  const [loading, setLoading] = useState(true)

  const loadLines = async () => {
    try {
      const { data } = await axios.get('/api/custom-lines?all=1')
      setLines(data || [])
    } catch {
      toast.error('Unable to load custom lines')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadLines() }, [])

  const addLine = async () => {
    if (!newLine.trim()) return
    try {
      const payload = { text: newLine.trim(), display_order: lines.length + 1, active: true }
      const { data } = await axios.post('/api/custom-lines', payload)
      setLines(ls => [...ls, data])
      setNewLine('')
      toast.success('Line added')
    } catch {
      toast.error('Unable to add line')
    }
  }

  const removeLine = async (id) => {
    if (!window.confirm('Delete this line?')) return
    try {
      await axios.delete(`/api/custom-lines/${id}`)
      setLines(ls => ls.filter(l => l.id !== id))
      toast.success('Line removed')
    } catch {
      toast.error('Unable to remove line')
    }
  }

  const toggleLine = async (line) => {
    try {
      const updatedActive = !line.active
      const { data } = await axios.put(`/api/custom-lines/${line.id}`, { ...line, active: updatedActive })
      setLines(ls => ls.map(l => l.id === line.id ? data : l))
      toast.success(`Line turned ${updatedActive ? 'On' : 'Off'}`)
    } catch {
      toast.error('Unable to update line status')
    }
  }

  const updateText = (id, text) => setLines(ls => ls.map(l => l.id === id ? { ...l, text } : l))

  const saveLineText = async (line) => {
    try {
      const { data } = await axios.put(`/api/custom-lines/${line.id}`, line)
      setLines(ls => ls.map(l => l.id === line.id ? data : l))
      toast.success('Line text updated')
    } catch {
      toast.error('Unable to save line text')
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white">Marquee Text</h1>
        <p className="font-sans text-sm text-gray-500 mt-1">Manage the scrolling text banner under the hero slider</p>
      </div>

      {/* Live Preview */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-5">
        <div className="border border-amber-700/30 rounded-xl p-5 bg-gray-800/50 text-center">
          <p className="font-sans text-xs text-gray-500 mb-3">Live Preview:</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {lines.filter(l => l.active).map((l, i) => (
              <React.Fragment key={l.id}>
                <span className="font-serif text-lg italic text-white">{l.text}</span>
                {i < lines.filter(x => x.active).length - 1 && (
                  <span className="text-amber-400 text-xl">·</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <p className="font-sans text-sm font-semibold text-white uppercase tracking-widest mb-4">Lines</p>
        <div className="space-y-3 mb-5">
          {loading ? (
            <div className="text-center py-4 text-sm text-gray-500">Loading custom lines…</div>
          ) : lines.map(line => (
            <div key={line.id} className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3">
              <FiMoreVertical size={14} className="text-gray-600 flex-shrink-0" />
              <input
                type="text"
                value={line.text}
                onChange={e => updateText(line.id, e.target.value)}
                onBlur={() => saveLineText(line)}
                className="flex-1 bg-transparent text-white text-sm font-sans focus:outline-none font-serif italic"
              />
              <label className="flex items-center gap-1.5 cursor-pointer flex-shrink-0">
                <input type="checkbox" checked={!!line.active} onChange={() => toggleLine(line)} className="accent-amber-600" />
                <span className="font-sans text-xs text-gray-400">Show</span>
              </label>
              <button onClick={() => removeLine(line.id)} className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0">
                <FiTrash2 size={13} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newLine}
            onChange={e => setNewLine(e.target.value)}
            placeholder="Add new marquee line…"
            className="flex-1 bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-amber-600"
            onKeyDown={e => e.key === 'Enter' && addLine()}
          />
          <button onClick={addLine} className="flex items-center gap-1.5 bg-amber-900/30 hover:bg-amber-800/40 text-amber-400 px-4 py-2.5 rounded-xl text-sm font-sans transition-all">
            <FiPlus size={14} /> Add
          </button>
        </div>
      </div>
    </div>
  )
}
