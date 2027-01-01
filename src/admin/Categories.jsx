import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ slug: '', name: '', description: '', active: true })
  const [error, setError] = useState('')

  async function load() {
    const { data, error: loadError } = await supabase.from('categories').select('*').order('name')
    if (loadError) setError(loadError.message)
    else setCategories(data ?? [])
  }
  useEffect(() => {
    if (!supabase) return
    supabase.from('categories').select('*').order('name').then(({ data, error: loadError }) => {
      if (loadError) setError(loadError.message)
      else setCategories(data ?? [])
    })
  }, [])

  async function submit(event) {
    event.preventDefault(); setError('')
    const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const { error: saveError } = await supabase.from('categories').upsert({ ...form, slug })
    if (saveError) setError(saveError.message)
    else { setForm({ slug: '', name: '', description: '', active: true }); await load() }
  }
  async function toggle(category) {
    const { error: updateError } = await supabase.from('categories').update({ active: !category.active }).eq('slug', category.slug)
    if (updateError) setError(updateError.message)
    else await load()
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Catalog</span><h1>Categories</h1></div></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <form className="admin-panel admin-form" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required /></label>
        <label>Slug<input value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} placeholder="Auto-generated" /></label>
        <label className="full-span">Description<textarea rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></label>
        <button className="button-primary">Save category</button>
      </form>
      <section className="admin-panel"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Slug</th><th>Status</th><th></th></tr></thead><tbody>{categories.map((category) => <tr key={category.slug}><td>{category.name}</td><td>{category.slug}</td><td>{category.active ? 'Active' : 'Hidden'}</td><td><button className="text-button" onClick={() => toggle(category)}>{category.active ? 'Hide' : 'Activate'}</button></td></tr>)}</tbody></table></div></section>
    </div>
  )
}
