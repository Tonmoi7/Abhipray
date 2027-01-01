import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, PackagePlus, Package, Tags, ShoppingBag, Users, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const links = [
  ['/admin', 'Dashboard', LayoutDashboard, true],
  ['/admin/products', 'Products', Package, false],
  ['/admin/products/new', 'Add Product', PackagePlus, false],
  ['/admin/categories', 'Categories', Tags, false],
  ['/admin/orders', 'Orders', ShoppingBag, false],
  ['/admin/customers', 'Customers', Users, false],
  ['/admin/settings', 'Settings', Settings, false],
]

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  return (
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/">ABHIPRAY <small>Admin</small></Link>
        <nav aria-label="Administration">
          {links.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end}><Icon size={18} />{label}</NavLink>
          ))}
        </nav>
        <button className="admin-logout" onClick={async () => { await signOut(); navigate('/') }}>
          <LogOut size={18} />Sign out
        </button>
      </aside>
      <section className="admin-content">
        <header className="admin-topbar"><div><span>Administration</span><strong>{user?.email}</strong></div><Link className="button-outline" to="/">View storefront</Link></header>
        <Outlet />
      </section>
    </main>
  )
}
