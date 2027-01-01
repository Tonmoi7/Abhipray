import { lazy, Suspense } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import { StoreProvider } from './context/StoreContext'
import SiteLayout from './components/SiteLayout'

const HomePage = lazy(() => import('./pages/Home'))
const ShopPage = lazy(() => import('./pages/Shop'))
const ProductPage = lazy(() => import('./pages/ProductDetails'))
const CartPage = lazy(() => import('./pages/Cart'))
const CheckoutPage = lazy(() => import('./pages/Checkout'))
const LoginPage = lazy(() => import('./pages/Login'))
const RegisterPage = lazy(() => import('./pages/Register'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPassword'))
const AccountPage = lazy(() => import('./pages/Profile'))
const AboutPage = lazy(() => import('./pages/InfoPages').then((module) => ({ default: module.AboutPage })))
const ContactPage = lazy(() => import('./pages/InfoPages').then((module) => ({ default: module.ContactPage })))
const PolicyPage = lazy(() => import('./pages/InfoPages').then((module) => ({ default: module.PolicyPage })))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const AdminDashboard = lazy(() => import('./admin/Dashboard'))
const AdminProducts = lazy(() => import('./admin/Products'))
const AdminAddProduct = lazy(() => import('./admin/AddProduct'))
const AdminEditProduct = lazy(() => import('./admin/AddProduct').then((module) => ({ default: module.AdminEditProduct })))
const AdminCategories = lazy(() => import('./admin/Categories'))
const AdminOrders = lazy(() => import('./admin/Orders'))
const AdminCustomers = lazy(() => import('./admin/Customers'))
const AdminSettings = lazy(() => import('./admin/Settings'))

function RouteLoading() {
  return <p className="loading-state" role="status">Loading ABHIPRAY…</p>
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p className="loading-state">Loading your account…</p>
  return user ? children : <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
}

function ProtectedAdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth()
  const location = useLocation()
  if (loading) return <p className="loading-state">Loading administration…</p>
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  if (!isAdmin) return <Navigate to="/account" replace />
  return children
}

function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoading />}>
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage key="cart" />} />
        <Route path="/wishlist" element={<CartPage key="wishlist" initialTab="wishlist" />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/account/*" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedAdminRoute><AdminLayout /></ProtectedAdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminAddProduct />} />
          <Route path="products/:productId" element={<AdminEditProduct />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/:policy" element={<PolicyPage />} />
        <Route path="*" element={<main className="page-wrap"><h1>Page not found</h1><Link className="text-link-dark" to="/">Return home</Link></main>} />
      </Route>
    </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <AppRoutes />
      </StoreProvider>
    </AuthProvider>
  )
}
