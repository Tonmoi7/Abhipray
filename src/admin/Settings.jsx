import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminSettings() {
  const [coupons, setCoupons] = useState([])
  const [error, setError] = useState('')
  const [form, setForm] = useState({ code: '', label: '', discount_percent: 10, minimum_amount: 0, expires_at: '', active: true, category_slugs: '', first_order_only: false })
  const [reviews, setReviews] = useState([])
  const [subscribers, setSubscribers] = useState([])

  async function load() {
    const { data, error: loadError } = await supabase.from('coupons').select('*').order('code')
    if (loadError) setError(loadError.message)
    else setCoupons(data ?? [])
  }
  useEffect(() => {
    if (!supabase) return
    supabase.from('coupons').select('*').order('code').then(({ data, error: loadError }) => {
      if (loadError) setError(loadError.message)
      else setCoupons(data ?? [])
    })
    supabase.from('product_reviews').select('*').order('created_at', { ascending: false }).then(({ data, error: loadError }) => {
      if (!loadError) setReviews(data ?? [])
    })
    supabase.from('newsletter_subscribers').select('*').order('subscribed_at', { ascending: false }).then(({ data, error: loadError }) => {
      if (!loadError) setSubscribers(data ?? [])
    })
  }, [])

  async function submit(event) {
    event.preventDefault(); setError('')
    const payload = {
      code: form.code.trim().toUpperCase(),
      label: form.label,
      discount_percent: Number(form.discount_percent),
      minimum_amount: Number(form.minimum_amount),
      expires_at: new Date(form.expires_at).toISOString(),
      starts_at: new Date().toISOString(),
      category_slugs: form.category_slugs.split(',').map((slug) => slug.trim()).filter(Boolean),
      first_order_only: form.first_order_only,
      active: form.active,
    }
    const { error: saveError } = await supabase.from('coupons').upsert(payload)
    if (saveError) setError(saveError.message)
    else { setForm({ code: '', label: '', discount_percent: 10, minimum_amount: 0, expires_at: '', active: true, category_slugs: '', first_order_only: false }); await load() }
  }
  async function moderateReview(reviewId, status) {
    setError('')
    const { error: updateError } = await supabase.from('product_reviews').update({ status }).eq('id', reviewId)
    if (updateError) setError(updateError.message)
    else setReviews((rows) => rows.map((row) => row.id === reviewId ? { ...row, status } : row))
  }
  async function toggleSubscriber(email, currentlySubscribed) {
    setError('')
    const { error: updateError } = await supabase
      .from('newsletter_subscribers')
      .update({ unsubscribed_at: currentlySubscribed ? new Date().toISOString() : null })
      .eq('email', email)
    if (updateError) setError(updateError.message)
    else setSubscribers((rows) => rows.map((row) => row.email === email
      ? { ...row, unsubscribed_at: currentlySubscribed ? new Date().toISOString() : null }
      : row))
  }
  async function toggleCoupon(code, active) {
    setError('')
    const { error: updateError } = await supabase.from('coupons').update({ active: !active }).eq('code', code)
    if (updateError) setError(updateError.message)
    else setCoupons((rows) => rows.map((row) => row.code === code ? { ...row, active: !active } : row))
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Store</span><h1>Settings & coupons</h1></div></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <form className="admin-panel admin-form" onSubmit={submit}>
        <label>Code<input value={form.code} onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))} required /></label>
        <label>Label<input value={form.label} onChange={(event) => setForm((current) => ({ ...current, label: event.target.value }))} required /></label>
        <label>Discount %<input type="number" min="1" max="100" value={form.discount_percent} onChange={(event) => setForm((current) => ({ ...current, discount_percent: event.target.value }))} required /></label>
        <label>Minimum amount<input type="number" min="0" value={form.minimum_amount} onChange={(event) => setForm((current) => ({ ...current, minimum_amount: event.target.value }))} required /></label>
        <label className="full-span">Expires<input type="datetime-local" value={form.expires_at} onChange={(event) => setForm((current) => ({ ...current, expires_at: event.target.value }))} required /></label>
        <label className="full-span">Category slugs (comma separated)<input value={form.category_slugs} onChange={(event) => setForm((current) => ({ ...current, category_slugs: event.target.value }))} placeholder="mekhela,sarees" /></label>
        <label className="admin-checkbox"><input type="checkbox" checked={form.first_order_only} onChange={(event) => setForm((current) => ({ ...current, first_order_only: event.target.checked }))} />First order only</label>
        <label className="admin-checkbox"><input type="checkbox" checked={form.active} onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))} />Active</label>
        <button className="button-primary">Save coupon</button>
      </form>
      <section className="admin-panel"><h2>Coupons</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Code</th><th>Discount</th><th>Minimum</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>{coupons.map((coupon) => <tr key={coupon.code}><td>{coupon.code}</td><td>{coupon.discount_percent}%</td><td>₹{Number(coupon.minimum_amount).toLocaleString('en-IN')}</td><td>{new Date(coupon.expires_at).toLocaleDateString('en-IN')}</td><td>{coupon.active ? 'Active' : 'Inactive'}</td><td><button className="text-button" onClick={() => toggleCoupon(coupon.code, coupon.active)}>{coupon.active ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div></section>
      <section className="admin-panel"><h2>Review moderation</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Review</th><th>Rating</th><th>Status</th><th>Action</th></tr></thead><tbody>{reviews.map((review) => <tr key={review.id}><td>{review.body}</td><td>{review.rating}/5</td><td>{review.status}</td><td><select className="admin-select" value={review.status} onChange={(event) => moderateReview(review.id, event.target.value)}>{['pending','approved','rejected'].map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>{!reviews.length && <p className="muted">No reviews.</p>}</section>
      <section className="admin-panel"><h2>Newsletter subscribers</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Status</th><th>Action</th></tr></thead><tbody>{subscribers.map((subscriber) => <tr key={subscriber.id}><td>{subscriber.email}</td><td>{subscriber.unsubscribed_at ? 'Unsubscribed' : 'Subscribed'}</td><td><button className="text-button" onClick={() => toggleSubscriber(subscriber.email, !subscriber.unsubscribed_at)}>{subscriber.unsubscribed_at ? 'Resubscribe' : 'Unsubscribe'}</button></td></tr>)}</tbody></table></div>{!subscribers.length && <p className="muted">No subscribers.</p>}</section>
    </div>
  )
}
