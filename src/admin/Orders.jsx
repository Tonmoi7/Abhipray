import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const statuses = ['placed', 'processing', 'packed', 'shipped', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled', 'returned']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [shipment, setShipment] = useState({ carrier: '', tracking_number: '', tracking_url: '', status: 'pending' })
  const [returns, setReturns] = useState([])

  async function load() {
    const { data, error: loadError } = await supabase.from('orders').select('*, order_items(*), shipments(*)').order('created_at', { ascending: false })
    if (loadError) setError(loadError.message)
    else setOrders(data ?? [])
  }
  useEffect(() => {
    if (!supabase) return
    supabase.from('orders').select('*, order_items(*), shipments(*)').order('created_at', { ascending: false }).then(({ data, error: loadError }) => {
      if (loadError) setError(loadError.message)
      else setOrders(data ?? [])
    })
    supabase.from('return_requests').select('*').order('created_at', { ascending: false }).then(({ data, error: loadError }) => {
      if (!loadError) setReturns(data ?? [])
    })
  }, [])

  async function updateStatus(orderId, status) {
    setError('')
    const { error: updateError } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', orderId)
    if (updateError) setError(updateError.message)
    else await load()
  }

  function openOrder(order) {
    setSelected(order)
    const current = order.shipments?.[0]
    setShipment({
      carrier: current?.carrier || '',
      tracking_number: current?.tracking_number || '',
      tracking_url: current?.tracking_url || '',
      status: current?.status || 'pending',
    })
  }

  async function saveShipment(event) {
    event.preventDefault()
    if (!selected) return
    setError('')
    const payload = {
      order_id: selected.id,
      carrier: shipment.carrier.trim() || null,
      tracking_number: shipment.tracking_number.trim() || null,
      tracking_url: shipment.tracking_url.trim() || null,
      status: shipment.status,
      shipped_at: ['shipped', 'in_transit', 'delivered'].includes(shipment.status) ? new Date().toISOString() : null,
      delivered_at: shipment.status === 'delivered' ? new Date().toISOString() : null,
    }
    const { error: saveError } = await supabase.from('shipments').upsert(payload, { onConflict: 'order_id' })
    if (saveError) setError(saveError.message)
    else await load()
  }

  async function updateReturn(returnId, status) {
    setError('')
    const { error: saveError } = await supabase.from('return_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', returnId)
    if (saveError) setError(saveError.message)
    else {
      setReturns((rows) => rows.map((row) => row.id === returnId ? { ...row, status } : row))
    }
  }

  const filtered = orders.filter((order) => `${order.order_number ?? ''} ${order.guest_email ?? ''}`.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Fulfilment</span><h1>Orders</h1></div><input className="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order or email" /></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <section className="admin-panel"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th><th>Items</th><th></th></tr></thead><tbody>{filtered.map((order) => <tr key={order.id}><td>#{order.order_number ?? order.id.slice(0, 8)}</td><td>{order.guest_email || order.address?.email || 'Registered customer'}</td><td><select className="admin-select" value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)}>{statuses.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select></td><td>₹{Number(order.total_amount).toLocaleString('en-IN')}</td><td>{new Date(order.created_at).toLocaleDateString('en-IN')}</td><td>{order.order_items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0}</td><td><button className="text-button" onClick={() => openOrder(order)}>Shipment</button></td></tr>)}</tbody></table></div>{!filtered.length && <p className="muted">No matching orders.</p>}</section>
      {selected && <section className="admin-panel"><h2>Shipment · #{selected.order_number || selected.id.slice(0,8)}</h2><form className="admin-form" onSubmit={saveShipment}>
        <label>Carrier<input value={shipment.carrier} onChange={(event) => setShipment((current) => ({ ...current, carrier: event.target.value }))} /></label>
        <label>Tracking number<input value={shipment.tracking_number} onChange={(event) => setShipment((current) => ({ ...current, tracking_number: event.target.value }))} /></label>
        <label className="full-span">Tracking URL<input type="url" value={shipment.tracking_url} onChange={(event) => setShipment((current) => ({ ...current, tracking_url: event.target.value }))} /></label>
        <label>Shipment status<select value={shipment.status} onChange={(event) => setShipment((current) => ({ ...current, status: event.target.value }))}>{['pending','label_created','shipped','in_transit','delivered'].map((status) => <option key={status}>{status}</option>)}</select></label>
        <button className="button-primary">Save shipment</button>
      </form></section>}
      <section className="admin-panel"><h2>Return requests</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reason</th><th>Status</th><th>Requested</th><th>Action</th></tr></thead><tbody>{returns.map((request) => <tr key={request.id}><td>{request.reason}</td><td>{request.status}</td><td>{new Date(request.created_at).toLocaleDateString('en-IN')}</td><td><select className="admin-select" value={request.status} onChange={(event) => updateReturn(request.id, event.target.value)}>{['requested','approved','rejected','pickup_scheduled','received','refunded'].map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>{!returns.length && <p className="muted">No return requests.</p>}</section>
    </div>
  )
}
