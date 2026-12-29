import { useState } from 'react'
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from 'lucide-react'
import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { name: 'Home', href: '#top' },
    { name: 'Shop', href: '#collections' },
    { name: 'Mekhela Sador', href: '#categories' },
    { name: 'Sarees', href: '#categories' },
    { name: 'Kurtis', href: '#categories' },
    { name: 'About Us', href: '#story' },
  ]

  return (
    <header className="stitch-navbar">
      <div className="navbar-inner">

        {/* Logo */}
        <a href="#top" className="navbar-brand">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 2L20 12L12 22L4 12L12 2Z"
              stroke="#702C35"
              strokeWidth="1.4"
            />
            <path
              d="M12 6.5L16.5 12L12 17.5L7.5 12L12 6.5Z"
              stroke="#B89B5E"
              strokeWidth="1.4"
            />
            <circle cx="12" cy="12" r="1.5" fill="#A83232" />
          </svg>

          <span>ABHIPRAY</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="desktop-nav">
          {links.map((link, index) => (
            <a
              key={link.name}
              href={link.href}
              className={index === 0 ? 'active' : ''}
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Right Icons */}
        <div className="navbar-actions">

          <button aria-label="Search">
            <Search />
          </button>

          <button className="account-icon" aria-label="My Account">
            <UserRound />
          </button>

          <button className="badge-icon" aria-label="Wishlist">
            <Heart />
            <span className="wishlist-badge">1</span>
          </button>

          <button className="badge-icon" aria-label="Shopping Bag">
            <ShoppingBag />
            <span className="cart-badge">2</span>
          </button>

          <button
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav className="mobile-nav">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
            >
              {link.name}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}

export default Navbar