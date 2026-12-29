import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, UserRound, X, ArrowRight } from 'lucide-react'
import { useStore } from '../hooks/useStore'
import { supabase } from '../lib/supabase'
import Seo from './Seo'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Mekhela Sador', to: '/shop?category=mekhela' },
  { label: 'Sarees', to: '/shop?category=sarees' },
  { label: 'Kurtis', to: '/shop?category=kurtis' },
  { label: 'About Us', to: '/about' },
]

function BrandMark() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2L20 12L12 22L4 12L12 2Z" stroke="currentColor" strokeWidth="1.25" />
    <path d="M12 6.5L16.5 12L12 17.5L7.5 12L12 6.5Z" stroke="#B89B5E" strokeWidth="1.25" />
    <circle cx="12" cy="12" r="1.5" fill="#A83232" />
  </svg>
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { cartCount, wishlist } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const searchRef = useRef(null)
  const searchTriggerRef = useRef(null)
  const closeMenu = () => setMenuOpen(false)
  const toggleSearch = () => {
    setMenuOpen(false)
    setSearchOpen((open) => !open)
  }
  const toggleMenu = () => {
    setSearchOpen(false)
    setMenuOpen((open) => !open)
  }
  const submitSearch = (event) => {
    event.preventDefault()
    const trimmedQuery = query.trim()
    setSearchOpen(false)
    navigate(trimmedQuery ? `/shop?q=${encodeURIComponent(trimmedQuery)}` : '/shop')
  }
  useEffect(() => {
    const closeOnNavigation = window.setTimeout(() => {
      setSearchOpen(false)
      setMenuOpen(false)
    }, 0)
    return () => window.clearTimeout(closeOnNavigation)
  }, [location.pathname, location.search])
  useEffect(() => {
    if (!searchOpen) return undefined
    const handlePointerDown = (event) => {
      if (
        searchRef.current && !searchRef.current.contains(event.target)
        && searchTriggerRef.current && !searchTriggerRef.current.contains(event.target)
      ) setSearchOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [searchOpen])
  return <>
    <div className="announcement"><span>Complimentary insured shipping across India on orders above ₹5,000 · Use code ASSAM15</span></div>
    <header className="site-header">
      <div className="header-inner">
        <button className="icon-button mobile-menu-button" onClick={toggleMenu} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link className="brand" to="/" aria-label="ABHIPRAY home"><BrandMark /><span>ABHIPRAY</span></Link>
        <nav className="desktop-nav" aria-label="Primary">
          {navigation.map((item) => <NavLink key={item.label} to={item.to} end={item.to === '/'} className={({ isActive }) => isActive ? 'active' : ''}>{item.label}</NavLink>)}
        </nav>
        <div className="header-actions">
          <button ref={searchTriggerRef} className="icon-button" aria-label={searchOpen ? 'Close search' : 'Search collections'} aria-expanded={searchOpen} onClick={toggleSearch}><Search size={20} /></button>
          <Link className="icon-button header-account" to="/account" aria-label="My account"><UserRound size={20} /></Link>
          <Link className="icon-button badge-link header-wishlist" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved products`}><Heart size={20} />{wishlist.length > 0 && <span className="count-badge wish-count">{wishlist.length}</span>}</Link>
          <Link className="icon-button badge-link" to="/cart" aria-label={`Shopping bag, ${cartCount} items`}><ShoppingBag size={20} />{cartCount > 0 && <span className="count-badge">{cartCount}</span>}</Link>
        </div>
      </div>
      {searchOpen && <form ref={searchRef} className="header-search" role="search" onSubmit={submitSearch}>
        <label className="sr-only" htmlFor="header-search-input">Search collections</label>
        <input id="header-search-input" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Muga, Pat, Mekhela Sador…" />
        <button className="button-primary" type="submit">Search</button>
      </form>}
      {menuOpen && <nav className="mobile-drawer" aria-label="Mobile navigation">
        {navigation.map((item) => <NavLink key={item.label} to={item.to} onClick={closeMenu}>{item.label}</NavLink>)}
        <Link to="/cart" onClick={closeMenu}>Cart & Wishlist</Link>
        <Link to="/account" onClick={closeMenu}>My Account</Link>
      </nav>}
    </header>
  </>
}

function Footer() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function subscribe(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError('')
    if (!supabase) {
      setError('Newsletter sign-up is unavailable until Supabase is configured.')
      setBusy(false)
      return
    }
    const { error: saveError } = await supabase.from('newsletter_subscribers').insert({ email: email.trim().toLowerCase() })
    if (saveError && saveError.code !== '23505') setError(saveError.message)
    else {
      setMessage('Thank you for subscribing to ABHIPRAY.')
      setEmail('')
    }
    setBusy(false)
  }
  return <footer className="site-footer">
    <div className="footer-grid">
      <div className="footer-brand">
        <Link className="brand" to="/"><BrandMark /><span>ABHIPRAY</span></Link>
        <p>The Elegance of Assam, Woven with Love. Authentic Assamese handloom Mekhela Sador, Muga, Pat, and Eri silk.</p>
        <div className="social-links"><a href="#instagram" aria-label="ABHIPRAY on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" /></svg></a><a href="#facebook" aria-label="ABHIPRAY on Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg></a></div>
      </div>
      <div><h2>Shop Categories</h2><Link to="/shop?category=mekhela">Mekhela Sador</Link><Link to="/shop?category=sarees">Assamese Silk Sarees</Link><Link to="/shop?fabric=Muga">Muga Silk Collection</Link><Link to="/shop?fabric=Pat">Pat Silk Collection</Link><Link to="/shop?category=eri">Eri Silk & Kurtis</Link></div>
      <div><h2>Customer Care</h2><Link to="/about">About the Brand</Link><Link to="/contact">Contact Us</Link><Link to="/shipping-policy">Shipping Policy</Link><Link to="/return-policy">Return Policy</Link><Link to="/privacy-policy">Privacy Policy</Link></div>
      <div className="newsletter">
        <h2>Newsletter</h2>
        <p>Receive stories from Sualkuchi weavers and early access to new handloom weaves.</p>
        <form onSubmit={subscribe}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /><button aria-label="Subscribe" disabled={busy}><ArrowRight size={18} /></button></form>
        {message && <p className="success-message" role="status">{message}</p>}
        {error && <p className="error-text" role="alert">{error}</p>}
      </div>
    </div>
    <div className="footer-bottom"><span>© 2026 ABHIPRAY. Handwoven in Assam.</span><span>Guwahati · Sualkuchi · New Delhi</span><Link to="/terms">Terms</Link></div>
  </footer>
}

export default function SiteLayout() {
  const location = useLocation()
  const routeClass = location.pathname.startsWith('/product/') ? ' route-product' : location.pathname === '/checkout' ? ' route-checkout' : ''
  return <div className={`app-shell${routeClass}`}><Seo /><Header /><main className={location.pathname === '/' ? 'has-mobile-nav' : ''}><Outlet /></main><Footer />
    <nav className="home-mobile-nav" aria-label="Mobile bottom navigation">
      <Link to="/"><span aria-hidden="true">⌂</span>Home</Link><Link to="/shop"><span aria-hidden="true">▦</span>Shop</Link>
      <Link to="/wishlist"><Heart size={18} />Wishlist</Link><Link to="/cart"><ShoppingBag size={18} />Bag</Link><Link to="/account"><UserRound size={18} />Account</Link>
    </nav>
  </div>
}
