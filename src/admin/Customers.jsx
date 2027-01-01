import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [ordersByCustomer, setOrdersByCustomer] = useState({})

  useEffect(() => {
    Promise.all([
      supabase.from('profiles').select('id,email,full_name,phone,role,created_at').eq('role', 'customer').order('created_at', { ascending: false }),
      supabase.from('orders').select('id,user_id,status'),
    ]).then(([customerResult, orderResult]) => {
      if (customerResult.error) setError(customerResult.error.message)
      else setCustomers(customerResult.data ?? [])
      if (!orderResult.error) {
        setOrdersByCustomer((orderResult.data ?? []).reduce((summary, order) => {
          if (order.user_id) summary[order.user_id] = (summary[order.user_id] || 0) + 1
          return summary
        }, {}))
      }
    })
  }, [])

  const filtered = customers.filter((customer) => `${customer.full_name ?? ''} ${customer.email ?? ''} ${customer.phone ?? ''}`.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Audience</span><h1>Customers</h1></div><input className="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer" /></div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <section className="admin-panel"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th></tr></thead><tbody>{filtered.map((customer) => <tr key={customer.id}><td>{customer.full_name || 'Customer'}</td><td>{customer.email}</td><td>{customer.phone || '—'}</td><td>{ordersByCustomer[customer.id] || 0}</td><td>{new Date(customer.created_at).toLocaleDateString('en-IN')}</td></tr>)}</tbody></table></div>{!filtered.length && <p className="muted">No customers found.</p>}</section>
    </div>
  )
}
