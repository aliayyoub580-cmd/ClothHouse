import React, { useEffect, useState } from 'react'
import { FiSave } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'
import { demoSiteSettings } from '../../data/demoData'

export default function AdminSiteSettings() {
  const [form, setForm] = useState(demoSiteSettings)
  const [loading, setLoading] = useState(true)
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data } = await axios.get('/api/settings')
        if (data && Object.keys(data).length > 0) {
          setForm(prev => ({ ...prev, ...data }))
        }
      } catch (err) {
        toast.error('Unable to load site settings')
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const handleSave = async () => {
    try {
      await axios.put('/api/settings', form)
      toast.success('Site settings saved successfully!')
    } catch {
      toast.error('Unable to save settings')
    }
  }

  const sections = [
    { title: 'Brand Info', fields: [['Site Name', 'site_name'], ['Tagline', 'tagline'], ['Footer Description', 'footer_text'], ['Copyright Text', 'copyright']] },
    { title: 'Contact', fields: [['Contact Email', 'email'], ['WhatsApp Number', 'whatsapp']] },
    { title: 'Social Media', fields: [['Instagram URL', 'instagram'], ['Facebook URL', 'facebook']] },
    { title: 'Payment Numbers', fields: [['JazzCash Number', 'jazzcash_number'], ['Easypaisa Number', 'easypaisa_number']] },
  ]

  if (loading) {
    return <div className="text-white font-sans text-sm">Loading site settings...</div>
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6"><h1 className="font-serif text-3xl text-white">Site Settings</h1><p className="font-sans text-sm text-gray-500 mt-1">Global website configuration</p></div>

      <div className="space-y-5">
        {sections.map(sec => (
          <div key={sec.title} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h2 className="font-sans text-xs text-gray-400 uppercase tracking-widest mb-4 font-semibold">{sec.title}</h2>
            <div className="space-y-4">
              {sec.fields.map(([label, key]) => (
                <div key={key}>
                  <label className="block font-sans text-xs text-gray-500 mb-1.5">{label}</label>
                  <input type="text" value={form[key] || ''} onChange={e => f(key, e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" />
                </div>
              ))}
            </div>
          </div>
        ))}

        <button onClick={handleSave} className="flex items-center gap-2 bg-plum hover:bg-plum-light text-white font-sans font-semibold px-6 py-3 rounded-xl text-sm transition-all">
          <FiSave size={15} /> Save All Settings
        </button>
      </div>
    </div>
  )
}



