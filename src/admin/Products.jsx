import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  async function load() {
    if (!supabase) return
    const { data, error: loadError } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    if (loadError) setError(loadError.message)
    else setProducts(data ?? [])
  }
  useEffect(() => {
    if (!supabase) return
    supabase.from('products').select('*').order('created_at', { ascending: false }).then(({ data, error: loadError }) => {
      if (loadError) setError(loadError.message)
      else setProducts(data ?? [])
    })
  }, [])

  async function updateProduct(id, changes) {
    setBusy(id); setError('')
    const { error: updateError } = await supabase.from('products').update(changes).eq('id', id)
    if (updateError) setError(updateError.message)
    else await load()
    setBusy('')
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Catalog</span><h1>Products</h1></div><Link className="button-primary" to="/admin/products/new">Add product</Link></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <section className="admin-panel"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Published</th><th>Actions</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><strong>{product.name}</strong><small>{product.sku || product.id}</small></td><td>₹{Number(product.price).toLocaleString('en-IN')}</td><td><input className="admin-input stock-input" type="number" min="0" defaultValue={product.stock} onBlur={(event) => updateProduct(product.id, { stock: Math.max(0, Number(event.target.value) || 0) })} /></td><td><button className={`status-toggle ${product.published ? 'on' : ''}`} disabled={busy === product.id} onClick={() => updateProduct(product.id, { published: !product.published })}>{product.published ? 'Published' : 'Draft'}</button></td><td><Link className="text-button" to={`/admin/products/${encodeURIComponent(product.id)}`}>Edit</Link>{' '}<button className="text-button" disabled={busy === product.id} onClick={() => updateProduct(product.id, { published: false })}>Archive</button></td></tr>)}</tbody></table></div>{!products.length && <p className="muted">No products found.</p>}</section>
    </div>
  )
}
