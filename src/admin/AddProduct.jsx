import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminAddProduct() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [imageFiles, setImageFiles] = useState([])
  const [variants, setVariants] = useState('')
  const [form, setForm] = useState({ id: '', slug: '', name: '', category_slug: '', description: '', description_short: '', fabric: '', sku: '', price: '', compare_at: '', stock: '0', published: true, featured: false, is_new: true })

  useEffect(() => {
    if (!supabase) return
    supabase.from('categories').select('slug,name').order('name').then(({ data, error: loadError }) => {
      if (loadError) setError(loadError.message)
      else setCategories(data ?? [])
    })
  }, [])

  function change(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('')
    if (!supabase) { setError('Supabase is not configured.'); setBusy(false); return }
    const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const id = form.id || slug
    const payload = { id, slug, name: form.name.trim(), category_slug: form.category_slug, description: form.description.trim(), description_short: form.description_short.trim(), fabric: form.fabric.trim(), sku: form.sku.trim() || null, price: Number(form.price), compare_at: form.compare_at ? Number(form.compare_at) : null, stock: Number(form.stock) || 0, published: form.published, featured: form.featured, is_new: form.is_new }
    const { error: saveError } = await supabase.from('products').insert(payload)
    if (saveError) setError(saveError.message)
    else {
      const variantRows = variants.split(',').map((name) => name.trim()).filter(Boolean)
      if (variantRows.length) {
        await supabase.from('product_variants').upsert(
          variantRows.map((name) => ({ product_id: id, name, stock: Number(form.stock) || 0, active: true })),
          { onConflict: 'product_id,name' },
        )
      }
      for (let index = 0; index < imageFiles.length; index += 1) {
        const file = imageFiles[index]
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-')
        const path = `${id}/${Date.now()}-${index}-${safeName}`
        const { error: uploadError } = await supabase.storage.from('abhipray-product-images').upload(path, file, { upsert: false, contentType: file.type })
        if (uploadError) { setError(uploadError.message); break }
        const { data: publicUrl } = supabase.storage.from('abhipray-product-images').getPublicUrl(path)
        await supabase.from('product_images').upsert({
          product_id: id,
          image_url: publicUrl.publicUrl,
          alt_text: form.name.trim(),
          position: index,
        }, { onConflict: 'product_id,position' })
        if (index === 0) await supabase.from('products').update({ image_url: publicUrl.publicUrl }).eq('id', id)
      }
      navigate('/admin/products')
    }
    setBusy(false)
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Catalog</span><h1>Add product</h1></div><Link className="button-outline" to="/admin/products">Back</Link></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <form className="admin-panel admin-form" onSubmit={submit}>
        {['name','slug','id','category_slug','fabric','sku','price','compare_at','stock','description_short','description'].map((name) => {
          if (name === 'category_slug') return <label key={name}>Category<select name={name} value={form[name]} onChange={change} required><option value="">Select category</option>{categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label>
          if (name === 'description') return <label className="full-span" key={name}>Description<textarea name={name} rows={5} value={form[name]} onChange={change} required /></label>
          return <label key={name}>{name.replaceAll('_',' ').replace(/^\w/, (c) => c.toUpper())}<input name={name} type={['price','compare_at','stock'].includes(name) ? 'number' : 'text'} min={name === 'stock' ? '0' : undefined} step={name === 'price' || name === 'compare_at' ? '0.01' : undefined} required={['name','category_slug','fabric','price','description_short'].includes(name) || name === 'category_slug'} value={form[name]} onChange={change} /></label>
        })}
        <label className="admin-checkbox"><input type="checkbox" name="published" checked={form.published} onChange={change} />Published</label>
        <label className="admin-checkbox"><input type="checkbox" name="featured" checked={form.featured} onChange={change} />Featured</label>
        <label className="admin-checkbox"><input type="checkbox" name="is_new" checked={form.is_new} onChange={change} />New arrival</label>
        <label className="full-span">Variant names (comma separated)<input value={variants} onChange={(event) => setVariants(event.target.value)} placeholder="S, M, L, XL" /></label>
        <label className="full-span">Product images<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setImageFiles(Array.from(event.target.files ?? []))} /></label>
        <button className="button-primary full-span" disabled={busy}>{busy ? 'Saving…' : 'Create product'}</button>
      </form>
    </div>
  )
}

export function AdminEditProduct() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(null)
  const [variants, setVariants] = useState('')
  const [imageFiles, setImageFiles] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supabase || !productId) return
    Promise.all([
      supabase.from('categories').select('slug,name').order('name'),
      supabase.from('products').select('*').eq('id', productId).single(),
      supabase.from('product_variants').select('name').eq('product_id', productId).order('name'),
    ]).then(([categoryResult, productResult, variantResult]) => {
      if (categoryResult.error) setError(categoryResult.error.message)
      if (productResult.error) { setError(productResult.error.message); return }
      if (variantResult.error) setError(variantResult.error.message)
      const row = productResult.data
      setCategories(categoryResult.data ?? [])
      setForm({
        id: row.id, slug: row.slug, name: row.name, category_slug: row.category_slug,
        description: row.description || '', description_short: row.description_short || '',
        fabric: row.fabric || '', sku: row.sku || '', price: String(row.price),
        compare_at: row.compare_at === null ? '' : String(row.compare_at),
        stock: String(row.stock), published: row.published, featured: row.featured, is_new: row.is_new,
      })
      setVariants((variantResult.data ?? []).map((variant) => variant.name).join(', '))
    })
  }, [productId])

  function change(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!form) return
    setBusy(true); setError('')
    const payload = {
      slug: form.slug, name: form.name.trim(), category_slug: form.category_slug,
      description: form.description.trim(), description_short: form.description_short.trim(),
      fabric: form.fabric.trim(), sku: form.sku.trim() || null, price: Number(form.price),
      compare_at: form.compare_at ? Number(form.compare_at) : null,
      stock: Number(form.stock) || 0, published: form.published,
      featured: form.featured, is_new: form.is_new,
    }
    const { error: updateError } = await supabase.from('products').update(payload).eq('id', productId)
    if (updateError) { setError(updateError.message); setBusy(false); return }
    const variantRows = variants.split(',').map((name) => name.trim()).filter(Boolean)
    const { data: existingVariants } = await supabase.from('product_variants').select('name,stock').eq('product_id', productId)
    await supabase.from('product_variants').delete().eq('product_id', productId)
    if (variantRows.length) {
      const { error: variantError } = await supabase.from('product_variants').insert(
        variantRows.map((name) => ({
          product_id: productId,
          name,
          stock: existingVariants?.find((variant) => variant.name === name)?.stock ?? 0,
          active: true,
        })),
      )
      if (variantError) setError(variantError.message)
    }
    for (let index = 0; index < imageFiles.length; index += 1) {
      const file = imageFiles[index]
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-')
      const path = `${productId}/${Date.now()}-${index}-${safeName}`
      const { error: uploadError } = await supabase.storage.from('abhipray-product-images').upload(path, file, { upsert: false, contentType: file.type })
      if (uploadError) { setError(uploadError.message); break }
      const { data: publicUrl } = supabase.storage.from('abhipray-product-images').getPublicUrl(path)
      await supabase.from('product_images').upsert({
        product_id: productId,
        image_url: publicUrl.publicUrl,
        alt_text: form.name.trim(),
        position: index,
      }, { onConflict: 'product_id,position' })
      if (index === 0) await supabase.from('products').update({ image_url: publicUrl.publicUrl }).eq('id', productId)
    }
    setBusy(false)
    navigate('/admin/products')
  }

  if (!form) return <div className="admin-page"><p className="muted">Loading product…</p>{error && <p className="error-text" role="alert">{error}</p>}</div>

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Catalog</span><h1>Edit product</h1></div><Link className="button-outline" to="/admin/products">Back</Link></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <form className="admin-panel admin-form" onSubmit={submit}>
        <label>Name<input name="name" value={form.name} onChange={change} required /></label>
        <label>Slug<input name="slug" value={form.slug} onChange={change} required /></label>
        <label>Category<select name="category_slug" value={form.category_slug} onChange={change} required><option value="">Select category</option>{categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label>
        <label>Fabric<input name="fabric" value={form.fabric} onChange={change} required /></label>
        <label>SKU<input name="sku" value={form.sku} onChange={change} /></label>
        <label>Price<input name="price" type="number" min="0" step="0.01" value={form.price} onChange={change} required /></label>
        <label>Compare at<input name="compare_at" type="number" min="0" step="0.01" value={form.compare_at} onChange={change} /></label>
        <label>Stock<input name="stock" type="number" min="0" value={form.stock} onChange={change} required /></label>
        <label className="full-span">Short description<input name="description_short" value={form.description_short} onChange={change} required /></label>
        <label className="full-span">Description<textarea name="description" rows={5} value={form.description} onChange={change} required /></label>
        <label className="admin-checkbox"><input type="checkbox" name="published" checked={form.published} onChange={change} />Published</label>
        <label className="admin-checkbox"><input type="checkbox" name="featured" checked={form.featured} onChange={change} />Featured</label>
        <label className="admin-checkbox"><input type="checkbox" name="is_new" checked={form.is_new} onChange={change} />New arrival</label>
        <label className="full-span">Variant names (comma separated)<input value={variants} onChange={(event) => setVariants(event.target.value)} /></label>
        <label className="full-span">Replace/add product images<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setImageFiles(Array.from(event.target.files ?? []))} /></label>
        <button className="button-primary full-span" disabled={busy}>{busy ? 'Saving…' : 'Update product'}</button>
      </form>
    </div>
  )
}
