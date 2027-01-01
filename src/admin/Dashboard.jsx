import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, customers: 0, products: 0, pending: 0, lowStock: 0 })
  const [recent, setRecent] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    Promise.all([
      supabase.from('orders').select('id,total_amount,status'),
      supabase.from('profiles').select('id').eq('role', 'customer'),
      supabase.from('products').select('id,stock,published'),
      supabase.from('orders').select('id,order_number,status,total_amount,created_at').order('created_at', { ascending: false }).limit(8),
    ]).then(([ordersResult, customersResult, productsResult, recentResult]) => {
      const queryError = [ordersResult.error, customersResult.error, productsResult.error, recentResult.error].find(Boolean)
      if (queryError) { setError(queryError.message); return }
      const orders = ordersResult.data ?? []
      const products = productsResult.data ?? []
      setStats({
        orders: orders.length,
        revenue: orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0),
        customers: (customersResult.data ?? []).length,
        products: products.filter((product) => product.published).length,
        pending: orders.filter((order) => ['placed', 'processing'].includes(order.status)).length,
        lowStock: products.filter((product) => product.stock <= 5).length,
      })
      setRecent(recentResult.data ?? [])
    })
  }, [])

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Store overview</span><h1>Dashboard</h1></div><Link className="button-primary" to="/admin/products/new">Add product</Link></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="admin-stats">
        {[['Total revenue', `₹${stats.revenue.toLocaleString('en-IN')}`], ['Orders', stats.orders], ['Customers', stats.customers], ['Published products', stats.products], ['Pending orders', stats.pending], ['Low stock', stats.lowStock]].map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}
      </div>
      <section className="admin-panel"><h2>Recent orders</h2>{recent.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Status</th><th>Total</th><th>Date</th></tr></thead><tbody>{recent.map((order) => <tr key={order.id}><td><Link to="/admin/orders">#{order.order_number ?? order.id}</Link></td><td>{order.status}</td><td>₹{Number(order.total_amount).toLocaleString('en-IN')}</td><td>{new Date(order.created_at).toLocaleDateString('en-IN')}</td></tr>)}</tbody></table></div> : <p className="muted">No orders have been placed yet.</p>}</section>
    </div>
  )
}
