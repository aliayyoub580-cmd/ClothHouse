require('dotenv').config()
const bcrypt = require('bcryptjs')
const supabase = require('../lib/supabase')

async function main() {
  const email = String(process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase()
  const password = String(process.env.SEED_ADMIN_PASSWORD || '')
  if (!email || !password) throw new Error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required')

  const password_hash = await bcrypt.hash(password, 12)
  const { data, error } = await supabase
    .from('admins')
    .upsert({ email, password_hash, role: 'admin' }, { onConflict: 'email' })
    .select('id, email, role')
    .single()

  if (error) throw error
  console.log(`Admin account saved: ${data.email}`)
}

main().catch((error) => {
  console.error(error.message || error)
  process.exitCode = 1
})
