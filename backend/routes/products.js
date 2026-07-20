const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const upload = require('../middleware/upload')
const supabase = require('../lib/supabase')

const normalizeProductPayload = (body) => {
  const toArray = value => Array.isArray(value) ? value : String(value || '').split(',').map(item => item.trim()).filter(Boolean)
  const rawCostPrice = body.cost_price ?? body.costPrice ?? body.purchasePrice
  const benefits = typeof body.benefits === 'string'
    ? body.benefits.split('\n').map((item) => item.trim()).filter(Boolean)
    : Array.isArray(body.benefits)
      ? body.benefits
      : []

  return {
    name: body.name || '',
    slug: body.slug || (body.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    short_description: body.short_description || body.description || '',
    description: body.description || '',
    price: parseFloat(body.price) || 0,
    cost_price: rawCostPrice === '' || rawCostPrice == null ? 0 : parseFloat(rawCostPrice),
    discount_price: body.discount_price === '' || body.discount_price == null ? null : parseFloat(body.discount_price),
    stock: parseInt(body.stock, 10) || 0,
    category: body.category || '',
    sku: body.sku || null,
    subcategory: body.subcategory || '',
    collection: body.collection || '',
    product_type: body.product_type || '',
    fabric: body.fabric || '',
    pieces: body.pieces === '' || body.pieces == null ? null : parseInt(body.pieces, 10),
    colors: toArray(body.colors),
    sizes: toArray(body.sizes),
    clothing_type: body.clothing_type || '',
    low_stock_threshold: Math.max(0, parseInt(body.low_stock_threshold, 10) || 5),
    shirt_details: body.shirt_details || '',
    trouser_details: body.trouser_details || '',
    dupatta_details: body.dupatta_details || '',
    embroidery_details: body.embroidery_details || '',
    care_instructions: body.care_instructions || '',
    model_height: body.model_height || '',
    model_wearing_size: body.model_wearing_size || '',
    package_contents: body.package_contents || '',
    product_disclaimer: body.product_disclaimer || '',
    best_seller: body.best_seller === true || body.best_seller === 'true',
    new_arrival: body.new_arrival === true || body.new_arrival === 'true',
    image: body.image || '',
    hover_image: body.hover_image || '',
    badge: body.badge || 'None',
    featured: body.featured === true || body.featured === 'true',
    active: body.active === false || body.active === 'false' ? false : true,
    rating: parseFloat(body.rating) || 4.5,
    benefits,
    ingredients: body.ingredients || '',
    how_to_use: body.how_to_use || '',
  }
}

const uploadToStorage = async (file, prefix) => {
  const filename = `${Date.now()}-${prefix}-${file.originalname.replace(/\s+/g, '_')}`
  
  try {
    const { data, error } = await supabase.storage
      .from('products')
      .upload(filename, file.buffer, { contentType: file.mimetype, upsert: true })
    if (!error && data) {
      const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(filename)
      return publicUrl
    }
  } catch (e) {
    console.error("Upload to products bucket failed, trying review-media:", e)
  }

  try {
    const { data, error } = await supabase.storage
      .from('review-media')
      .upload(filename, file.buffer, { contentType: file.mimetype, upsert: true })
    if (!error && data) {
      const { data: { publicUrl } } = supabase.storage.from('review-media').getPublicUrl(filename)
      return publicUrl
    }
  } catch (e) {
    console.error("Upload to review-media bucket failed:", e)
  }

  return null
}

const schemaErrorMessage = (error) => {
  const text = `${error?.message || ''} ${error?.details || ''} ${error?.hint || ''}`
  if (
    error?.code === '42703' ||
    /cost_price/i.test(text) ||
    /schema cache/i.test(text)
  ) {
    return 'Database migration required: run the latest supabase-schema.sql so products.cost_price exists, then restart the backend.'
  }
  return null
}

const publicProductSelect = `
  id, name, slug, short_description, description, price, discount_price, stock,
  category, collection_id, image, hover_image, badge, featured, active, rating,
  sku, subcategory, collection, product_type, fabric, pieces, colors, sizes, clothing_type,
  low_stock_threshold, shirt_details, trouser_details, dupatta_details, embroidery_details,
  care_instructions, size_chart, model_height, model_wearing_size, package_contents,
  product_disclaimer, best_seller, new_arrival,
  benefits, ingredients, how_to_use, meta_title, meta_description, created_at, updated_at,
  product_images(*), reviews(*)
`

router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, product_images(*), reviews(*)')
      .order('created_at', { ascending: false })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Unable to load products' })
  }
})

router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('products').select(publicProductSelect)
    if (!includeInactive) query = query.eq('active', true)
    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.json([])
  }
})

router.get('/:slug', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(publicProductSelect)
      .eq('slug', req.params.slug)
      .maybeSingle()
    if (error) throw error
    if (!data) return res.status(404).json({ message: 'Product not found' })
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(404).json({ message: 'Product not found' })
  }
})

router.post('/', adminAuth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'hover_image', maxCount: 1 }]), async (req, res) => {
  try {
    let imageUrl = ''
    let hoverImageUrl = ''

    if (req.files) {
      if (req.files.image && req.files.image[0]) {
        imageUrl = await uploadToStorage(req.files.image[0], 'main') || ''
      }
      if (req.files.hover_image && req.files.hover_image[0]) {
        hoverImageUrl = await uploadToStorage(req.files.hover_image[0], 'hover') || ''
      }
    }

    const payload = normalizeProductPayload({
      ...req.body,
      image: imageUrl || req.body.image,
      hover_image: hoverImageUrl || req.body.hover_image
    })

    if (!payload.name || !payload.price) return res.status(400).json({ message: 'Name and price required' })
    if (Number.isNaN(payload.cost_price) || payload.cost_price <= 0) {
      return res.status(400).json({ message: 'Purchase price must be a positive number' })
    }

    const { data, error } = await supabase
      .from('products')
      .insert([payload])
      .select('*, product_images(*), reviews(*)')
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    console.error(err)
    res.status(schemaErrorMessage(err) ? 400 : 500).json({ message: schemaErrorMessage(err) || 'Server error' })
  }
})

router.put('/:id', adminAuth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'hover_image', maxCount: 1 }]), async (req, res) => {
  try {
    let imageUrl = ''
    let hoverImageUrl = ''

    if (req.files) {
      if (req.files.image && req.files.image[0]) {
        imageUrl = await uploadToStorage(req.files.image[0], 'main') || ''
      }
      if (req.files.hover_image && req.files.hover_image[0]) {
        hoverImageUrl = await uploadToStorage(req.files.hover_image[0], 'hover') || ''
      }
    }

    const payload = normalizeProductPayload({
      ...req.body,
      image: imageUrl || req.body.image,
      hover_image: hoverImageUrl || req.body.hover_image
    })
    if (Number.isNaN(payload.cost_price) || payload.cost_price <= 0) {
      return res.status(400).json({ message: 'Purchase price must be a positive number' })
    }

    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', req.params.id)
      .select('*, product_images(*), reviews(*)')
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(schemaErrorMessage(err) ? 400 : 500).json({ message: schemaErrorMessage(err) || 'Server error' })
  }
})

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('products').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
