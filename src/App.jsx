import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import { StoreProvider } from './context/StoreContext'
import SiteLayout from './components/SiteLayout'
import { HomePage, ShopPage, ProductPage, CartPage, CheckoutPage } from './pages/StorePages'
import { AccountPage, AuthPage } from './pages/AccountPages'
import { AboutPage, ContactPage, PolicyPage } from './pages/InfoPages'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p className="loading-state">Loading your account…</p>
  return user ? children : <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage key="cart" />} />
        <Route path="/wishlist" element={<CartPage key="wishlist" initialTab="wishlist" />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="/reset-password" element={<AuthPage key="reset" mode="reset" />} />
        <Route path="/account/*" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/:policy" element={<PolicyPage />} />
        <Route path="*" element={<main className="page-wrap"><h1>Page not found</h1><a className="text-link-dark" href="/">Return home</a></main>} />
      </Route>
    </Routes>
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
