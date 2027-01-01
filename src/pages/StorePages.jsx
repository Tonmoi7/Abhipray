import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, Heart, Minus, Plus, Search, ShoppingBag, Star, ZoomIn } from 'lucide-react'
import { useStore } from '../hooks/useStore'
import { useAuth } from '../hooks/useAuth'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { placeCodOrder } from '../services/orderService'

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`
const benefits = [
  ['Authentic Assamese Designs', 'Rooted in traditional kinkhwap, mirijim, and gamusa motifs native to Assam.'],
  ['Premium Fabric Selection', 'Certified pure Muga, mulberry Pat, and handspun Ahimsa Eri silks.'],
  ['Traditional Craftsmanship', 'Handwoven by skilled master weavers across Sualkuchi and Upper Assam.'],
  ['Quality Assurance', 'Every drape undergoes a multi-point weave, finish, and Silk Mark inspection.'],
  ['Secure Payments', 'Encrypted payment options are enabled through a configured payment provider.'],
  ['Reliable Delivery', 'Insured, thoughtfully packaged dispatch across India and worldwide.'],
]

function ProductCard({ product, label }) {
  const { addToCart, toggleWishlist, wishlist } = useStore()
  const [added, setAdded] = useState(false)
  const saved = wishlist.includes(product.id)
  const canQuickAdd = product.stock > 0 && (!product.variantStock?.length || product.variantStock.some((option) => option.stock > 0))
  function quickAdd() {
    const variant = product.variants?.find((name) => {
      const optionStock = product.variantStock?.find((option) => option.name === name)?.stock
      return optionStock === undefined ? product.stock > 0 : optionStock > 0
    }) ?? ''
    if (addToCart(product, 1, variant, product.colorOptions?.[0] ?? '')) {
      setAdded(true)
      window.setTimeout(() => setAdded(false), 1200)
    }
  }
  return <article className="product-card">
    <div className="product-card-image">
      <Link to={`/product/${product.slug}`} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" /></Link>
      {label && <span className="badge">{label}</span>}
      <button className={`save-product ${saved ? 'saved' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} aria-pressed={saved}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>
    </div>
    <h3><Link to={`/product/${product.slug}`}>{product.name}</Link></h3>
    <p className="product-caption">{product.descriptionShort}</p>
    <p className="product-price">{money(product.price)} {product.compareAt && <del>{money(product.compareAt)}</del>}</p>
    <div className="product-card-actions"><button className="button-outline" disabled={!canQuickAdd} onClick={quickAdd}>{added ? 'Added to Bag' : canQuickAdd ? 'Quick Add to Cart' : 'Out of Stock'}</button></div>
  </article>
}

function SectionHeading({ eyebrow, title, action, to = '/shop' }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{action && <Link className="section-action" to={to}>{action}<ArrowRight size={16} /></Link>}</div>
}

export function HomePage() {
  const { catalog, categoryList } = useStore()
  const [approvedReviews, setApprovedReviews] = useState([])
  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase
      .from('product_reviews')
      .select('id,rating,body,created_at,profiles(full_name)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(3)
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error('Unable to load customer testimonials:', error.message)
        else setApprovedReviews(data ?? [])
      })
    return () => { active = false }
  }, [])
  return <div className="home-page">
    <section className="hero">
     <img
  className="hero-image"
  src={`${import.meta.env.BASE_URL}images/hero-mekhela.jpg`}
  alt="Assamese woman wearing a traditional Muga silk Mekhela Sador"
  fetchPriority="high"
/>
      <div className="hero-overlay" />
      <div className="hero-content"><span className="eyebrow">The Elegance of Assam, Woven with Love</span><h1>Tradition Woven Into Elegance.</h1><p>Discover the timeless beauty of Assamese handloom and ethnic fashion.</p>
        <div className="hero-buttons"><Link className="button-primary" to="/shop">Explore Collection</Link><Link className="button-secondary" to="/shop?category=mekhela">Shop Now</Link></div>
      </div>
    </section>
    <section className="page-wrap home-categories" id="categories">
      <SectionHeading eyebrow="Curated Silks & Silhouettes" title="Shop by Category" action="View All Collections" />
      <div className="category-grid">{categoryList.map((category) => <Link className="category-card" key={category.slug} to={`/shop?category=${category.slug}`}>
        <div className="category-image"><img src={category.image} alt={category.name} loading="lazy" /></div><div className="category-card-title"><h3>{category.name}</h3><ArrowRight size={17} /></div><p>{category.description}</p>
      </Link>)}</div>
    </section>
    <section className="featured-section" id="signature-collection"><div className="page-wrap">
      <SectionHeading eyebrow="Sualkuchi Master Looms" title="Our Signature Collection" action="View All Products" />
      <p className="section-intro">Each piece is handwoven in limited batches by master artisans of Assam.</p>
      <div className="product-grid">{catalog.filter((product) => product.featured).slice(0, 6).map((product, index) => <ProductCard key={product.id} product={product} label={index === 0 ? 'Best Seller' : undefined} />)}</div>
    </div></section>
    <section className="heritage page-wrap" id="cultural-story">
      <div className="heritage-photo"><img src={catalog[0]?.gallery?.[2] ?? catalog[0]?.image} alt="Assamese master weaver at a traditional handloom" loading="lazy" /></div>
      <div><span className="eyebrow">Our Heritage</span><h2>Rooted in Assam. Made for Generations.</h2><p>Every thread tells a story. ABHIPRAY brings you closer to the rich textile heritage of Assam, celebrating traditional craftsmanship through timeless clothing.</p><p>Working alongside master weavers from Sualkuchi and Upper Assam, each Mekhela Sador and silk drape honours centuries-old taat xaal techniques and sacred Assamese motifs.</p><Link className="button-secondary" to="/about">Discover Our Craft</Link></div>
    </section>
    <section className="page-wrap arrivals-section"><SectionHeading eyebrow="Fresh From the Loom" title="New Arrivals" action="Shop New In" />
      <div className="product-grid">{catalog.filter((product) => product.isNew).map((product) => <ProductCard key={product.id} product={product} label="New Arrival" />)}</div>
    </section>
    <section className="promo-banner"><img src={catalog[3]?.image} alt="" loading="lazy" /><div className="promo-shade" /><div><span className="eyebrow">Festive & Bridal Trousseau</span><h2>Celebrate Your Heritage in Style.</h2><Link to="/shop?category=mekhela" className="button-primary">Explore the Collection</Link></div></section>
    <section className="page-wrap promise-section" id="why-abhipray"><div className="center-heading"><span className="eyebrow">The ABHIPRAY Promise</span><h2>Why Choose ABHIPRAY?</h2></div><div className="benefit-grid">{benefits.map(([title, detail], i) => <article key={title}><span className="benefit-symbol">{['✧', '◈', '⌘', '✦', '◇', '↗'][i]}</span><h3>{title}</h3><p>{detail}</p></article>)}</div></section>
    <section className="testimonials"><div className="page-wrap"><div className="center-heading"><span className="eyebrow">Cherished By Our Patrons</span><h2>Customer Testimonials</h2></div>{approvedReviews.length ? <div className="testimonial-grid">{approvedReviews.map((review) => <blockquote key={review.id}>
      <div className="stars" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} fill={index < review.rating ? 'currentColor' : 'none'} />)}</div>
      <p>“{review.body}”</p><footer><strong>{review.profiles?.full_name || 'Verified customer'}</strong><span>Verified purchase</span></footer>
    </blockquote>)}</div> : <p className="section-intro">Customer reviews will appear here after moderation.</p>}</div></section>
  </div>
}

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { catalog, categoryList } = useStore()
  const query = searchParams.get('q') ?? ''
  const fabric = searchParams.get('fabric') ?? ''
  const [priceRange, setPriceRange] = useState('all')
  const [color, setColor] = useState('')
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState('featured')
  const [listView, setListView] = useState(false)
  const [page, setPage] = useState(1)
  const selectedCategory = searchParams.get('category') ?? 'all'
  const setCategory = (category) => {
    const next = new URLSearchParams(searchParams)
    if (category === 'all') next.delete('category')
    else next.set('category', category)
    setSearchParams(next)
  }
  const setQuery = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }
  const setFabric = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('fabric', value)
    else next.delete('fabric')
    setSearchParams(next, { replace: true })
  }
  const shown = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    let result = catalog.filter((product) => {
      const catMatch = selectedCategory === 'all' || product.category === selectedCategory || product.fabric.toLowerCase() === selectedCategory
      const queryMatch = !normalized || `${product.name} ${product.descriptionShort} ${product.fabric} ${product.category}`.toLowerCase().includes(normalized)
      const fabricMatch = !fabric || product.fabric === fabric
      const productColors = product.colors ?? product.colorOptions ?? []
      const colorMatch = !color || productColors.some((option) => option.toLowerCase().includes(color.toLowerCase()))
      const priceMatch = priceRange === 'all' || (priceRange === 'under10' && product.price < 10000) || (priceRange === '10to25' && product.price >= 10000 && product.price <= 25000) || (priceRange === 'above25' && product.price > 25000)
      return catMatch && queryMatch && fabricMatch && colorMatch && priceMatch && (!inStock || product.stock > 0)
    })
    if (sort === 'price-asc') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') result = [...result].sort((a, b) => b.price - a.price)
    if (sort === 'newest') result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew))
    if (sort === 'featured') result = [...result].sort((a, b) => Number(b.featured) - Number(a.featured))
    return result
  }, [catalog, selectedCategory, query, fabric, priceRange, color, inStock, sort])
  const pageSize = 6
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageProducts = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const clearFilters = () => { setQuery(''); setFabric(''); setPriceRange('all'); setColor(''); setInStock(false); setSort('featured'); setSearchParams({}) }
  return <main className="page-wrap shop-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} /><span>Shop All Handloom</span></nav>
    <div className="shop-heading"><div><span className="eyebrow">Assamese Handloom Archive</span><h1 className="page-title">All Handwoven Collections</h1><p>Explore authentic Muga, Pat, and Eri silk Mekhela Sadors, sarees, blouses, and contemporary Assamese silhouettes.</p></div>
      <form className="catalog-search" onSubmit={(event) => { event.preventDefault(); const next = new URLSearchParams(searchParams); const trimmedQuery = query.trim(); if (trimmedQuery) next.set('q', trimmedQuery); else next.delete('q'); setSearchParams(next) }}><label className="sr-only" htmlFor="catalog-search">Search products</label><Search size={18} /><input id="catalog-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Muga, Pat, Mekhela Sador…" /><button type="submit">Search</button><div className="popular-search"><span>Popular:</span>{[['Muga Silk', 'Muga'], ['Bridal Pat', 'Wedding'], ['Eri Ethnic', 'Eri']].map(([label, q]) => <button key={q} type="button" onClick={() => setQuery(q)}>{label}</button>)}</div></form>
    </div>
    <div className="category-tabs" role="tablist" aria-label="Collections">{[['all', 'All Products'], ...categoryList.map(({ slug, name }) => [slug, name])].map(([slug, name]) => <button key={slug} role="tab" aria-selected={selectedCategory === slug} className={selectedCategory === slug ? 'selected' : ''} onClick={() => setCategory(slug)}>{name}</button>)}</div>
    <div className="shop-layout">
      <aside className="filter-sidebar"><div className="filter-header"><h2>Filters</h2><button onClick={clearFilters}>Reset All</button></div>
        <fieldset><legend>Fabric</legend>{[['Muga', 'Pure Muga Silk'], ['Pat', 'Mulberry Pat Silk'], ['Eri', 'Ahimsa Eri Silk'], ['Cotton', 'Handloom Cotton']].map(([value, label]) => <label key={value}><input type="radio" name="fabric" value={value} checked={fabric === value} onChange={() => setFabric(fabric === value ? '' : value)} />{label}</label>)}</fieldset>
        <fieldset><legend>Price Range (₹)</legend>{[['all', 'All Prices'], ['under10', 'Under ₹10,000'], ['10to25', '₹10,000 – ₹25,000'], ['above25', 'Above ₹25,000']].map(([value, label]) => <label key={value}><input type="radio" name="price" value={value} checked={priceRange === value} onChange={() => setPriceRange(value)} />{label}</label>)}</fieldset>
        <fieldset><legend>Color Palette</legend><div className="color-filter">{[['Gold', '#b89b5e'], ['Maroon', '#702c35'], ['Red', '#a83232'], ['Ivory', '#faf9f6']].map(([value, swatch]) => <button key={value} title={value} aria-label={`Filter ${value}`} aria-pressed={color === value} style={{ backgroundColor: swatch }} className={color === value ? 'chosen' : ''} onClick={() => setColor(color === value ? '' : value)} />)}</div></fieldset>
        <fieldset><legend>Availability</legend><label><input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />Ready to Ship Only</label></fieldset>
      </aside>
      <section className="catalog-results" aria-live="polite">
        <div className="catalog-toolbar"><p>Showing {shown.length} handwoven {shown.length === 1 ? 'piece' : 'pieces'}</p><div><label className="sr-only" htmlFor="sort-select">Sort products</label><select id="sort-select" className="form-control" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Sort: Featured</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="newest">Newest Arrivals</option></select><button className={listView ? 'view-toggle' : 'view-toggle active'} onClick={() => setListView(false)} aria-label="Grid view">▦</button><button className={listView ? 'view-toggle active' : 'view-toggle'} onClick={() => setListView(true)} aria-label="List view">☷</button></div></div>
        {shown.length ? <div className={`product-grid catalog-grid ${listView ? 'list-view' : ''}`}>{pageProducts.map((product) => <ProductCard key={product.id} product={product} label={product.isNew ? 'New Arrival' : product.featured ? 'Featured' : undefined} />)}</div> : <div className="empty-state"><Search size={30} /><h2>No matching weaves found</h2><p>Try clearing your fabric or price filters to explore our full Sualkuchi collection.</p><button className="button-primary" onClick={clearFilters}>Reset Filters</button></div>}
        {shown.length > 0 && <nav className="pagination" aria-label="Pagination"><button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1}>Prev</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} className={number === currentPage ? 'current-page' : ''} aria-current={number === currentPage ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button>)}<button onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={currentPage === pageCount}>Next</button></nav>}
      </section>
    </div>
  </main>
}

export function ProductPage() {
  const { slug } = useParams()
  const { addToCart, catalog } = useStore()
  const product = catalog.find((entry) => entry.slug === slug)
  const [imageIndex, setImageIndex] = useState(0)
  const [variant, setVariant] = useState(product?.variants?.[0] ?? '')
  const [color, setColor] = useState(product?.colorOptions?.[0] ?? '')
  const [quantity, setQuantity] = useState(1)
  const [pin, setPin] = useState('')
  const [pinMessage, setPinMessage] = useState('')
  const [zoom, setZoom] = useState(false)
  const [added, setAdded] = useState(false)
  const [remoteReviews, setRemoteReviews] = useState([])
  useEffect(() => {
    if (!supabase || !slug) return
    let active = true
    supabase
      .from('product_reviews')
      .select('id,product_id,rating,body,status,created_at,profiles(full_name)')
      .eq('status', 'approved')
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error('Unable to load approved reviews:', error.message)
        else setRemoteReviews((data ?? []).filter((review) => {
          const rowProduct = catalog.find((entry) => entry.slug === slug)
          return rowProduct ? String(review.product_id ?? '') === String(rowProduct.id) : false
        }))
      })
    return () => { active = false }
  }, [slug, catalog])
  const navigate = useNavigate()
  if (!product) return <main className="page-wrap"><h1>Weave not found</h1><Link to="/shop">Return to the collection</Link></main>
  const photos = product.gallery ?? [product.image]
  const selectedVariant = product.variants?.includes(variant) ? variant : product.variants?.[0] ?? ''
  const selectedColor = product.colorOptions?.includes(color) ? color : product.colorOptions?.[0] ?? ''
  const selectedVariantStock = Math.min(product.stock, product.variantStock?.find((option) => option.name === selectedVariant)?.stock ?? product.stock)
  const selectedImage = photos[imageIndex] ?? photos[0]
  const onAdd = (goCheckout = false) => {
    addToCart(product, quantity, selectedVariant, selectedColor)
    setAdded(true)
    if (goCheckout) navigate('/cart')
    else window.setTimeout(() => setAdded(false), 1300)
  }
  return <main className="page-wrap product-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} /><Link to={`/shop?category=${product.category}`}>{product.category}</Link><ChevronRight size={14} /><span>{product.name}</span></nav>
    <div className="product-detail-layout">
      <section className="product-gallery" aria-label="Product images"><div className="gallery-thumbs">{photos.map((src, index) => <button key={src} className={imageIndex === index ? 'selected' : ''} onClick={() => setImageIndex(index)} aria-label={`View image ${index + 1}`}><img src={src} alt="" /></button>)}</div><div className="gallery-main"><img src={selectedImage} alt={product.name} /><button className="zoom-button" onClick={() => setZoom(true)}><ZoomIn size={17} /> Zoom</button></div></section>
      <section className="product-details">
        <div className="detail-topline"><span className="eyebrow">SKU: {product.sku ?? product.id.toUpperCase()}</span><span className="stock-status"><Check size={14} />{product.stock ? `In Stock · ${product.stock} available` : 'Out of Stock'}</span></div>
        <h1 className="page-title">{product.name}</h1>
        {product.rating && <div className="review-rating"><span aria-label={`${product.rating} out of 5 stars`}><Star /><Star /><Star /><Star /><Star /></span><a href="#reviews">{product.rating} ({product.reviewCount} Verified Reviews)</a></div>}
        <div className="detail-price"><strong>{money(product.price)}</strong>{product.compareAt && <del>{money(product.compareAt)}</del>}{product.compareAt && <span>{Math.round((1 - product.price / product.compareAt) * 100)}% Off</span>}</div><p className="tax-note">Inclusive of all taxes · Silk Mark Certified</p>
        {product.colorOptions?.length > 0 && <fieldset className="option-field"><legend>Color: <strong>{selectedColor}</strong></legend><div className="option-buttons">{product.colorOptions.map((option, index) => <button key={option} className={selectedColor === option ? 'chosen' : ''} onClick={() => setColor(option)}><span className={`swatch swatch-${index}`} />{option}</button>)}</div></fieldset>}
        {product.variants?.length > 0 && <fieldset className="option-field"><legend>Draping, Size & Blouse Option</legend><div className="variant-buttons">{product.variants.map((option) => { const stock = product.variantStock?.find((entry) => entry.name === option)?.stock; return <button key={option} className={selectedVariant === option ? 'chosen' : ''} disabled={stock === 0} onClick={() => setVariant(option)}>{option}{stock === 0 ? ' · Sold out' : ''}</button> })}</div></fieldset>}
        <div className="purchase-actions"><div className="quantity-control"><button aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={16} /></button><span>{quantity}</span><button aria-label="Increase quantity" disabled={quantity >= selectedVariantStock} onClick={() => setQuantity((value) => Math.min(selectedVariantStock, value + 1))}><Plus size={16} /></button></div><button className="button-primary" disabled={!product.stock || !selectedVariantStock} onClick={() => onAdd()}>{added ? 'Added to Cart' : 'Add to Cart'}</button></div>
        <button className="button-secondary buy-now" disabled={!product.stock || !selectedVariantStock} onClick={() => onAdd(true)}>Buy Now</button>
        <form className="pin-check" onSubmit={(event) => { event.preventDefault(); if (!/^\d{6}$/.test(pin)) setPinMessage('Enter a valid 6-digit PIN code.'); else setPinMessage(`Estimated delivery to PIN ${pin}: 3–4 business days · Insured shipping.`) }}><span>Check Delivery Availability</span><div><input className="form-control" inputMode="numeric" maxLength={6} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} placeholder="Enter 6-digit PIN (e.g. 781001)" /><button className="button-secondary">Check</button></div>{pinMessage && <p role="status">{pinMessage}</p>}</form>
        <div className="craft-details"><h2>Description</h2><p>{product.description ?? `${product.descriptionShort}. Handwoven by master artisans in Assam using traditional motifs and techniques.`}</p><dl><div><dt>Fabric</dt><dd>{product.weave ?? product.fabric}</dd></div><div><dt>Weave Origin</dt><dd>{product.origin ?? 'Assam, India'}</dd></div><div><dt>Mekhela / Sador Length</dt><dd>{product.length ?? 'Traditional handloom sizing'}</dd></div><div><dt>Care</dt><dd>{product.care ?? 'Follow garment care label'}</dd></div></dl></div>
      </section>
    </div>
    <section className="review-section" id="reviews">
      <div className="section-heading"><div><span className="eyebrow">Verified Patrons</span><h2>Customer Reviews</h2></div><Link to="/account/reviews" className="button-outline">Write a Review</Link></div>
      {remoteReviews.length ? <div className="review-grid">{remoteReviews.map((review) => (
        <article key={review.id}>
          <strong>{review.profiles?.full_name || 'Verified customer'}</strong>
          <span className="review-date">{new Date(review.created_at).toLocaleDateString('en-IN')}</span>
          <div className="stars" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, index) => <Star key={index} fill={index < review.rating ? 'currentColor' : 'none'} />)}
          </div>
          <p>{review.body}</p>
        </article>
      ))}</div> : <div className="empty-state"><p>No approved reviews are available for this weave yet.</p></div>}
    </section>
    <section className="related-section"><SectionHeading eyebrow="Sualkuchi Master Looms" title="Related & Recently Viewed" action="Shop All" /><div className="product-grid">{catalog.filter((entry) => entry.id !== product.id && entry.category === product.category).slice(0, 4).map((entry) => <ProductCard key={entry.id} product={entry} />)}</div></section>
    {zoom && <div className="zoom-modal" role="dialog" aria-modal="true" aria-label="Zoomed product image" onClick={() => setZoom(false)}><button aria-label="Close zoom">×</button><img src={selectedImage} alt={product.name} /></div>}
    <div className="mobile-product-bar"><div><strong>{money(product.price)}</strong><span>{product.fabric}</span></div><button className="button-primary" disabled={!product.stock} onClick={() => onAdd()}>Add to Cart</button></div>
  </main>
}

function OrderSummary({ compact = false, shippingMethod = 'standard' }) {
  const { items, subtotal, discount, shipping: standardShipping, total, activeCoupon, clearCoupon } = useStore()
  const shipping = shippingMethod === 'express' ? 350 : standardShipping
  const finalTotal = total - standardShipping + shipping
  return <aside className={`order-summary ${compact ? 'compact' : ''}`}><h2>Order Summary</h2>
    {!compact && <CouponForm />}
    <div className="summary-lines"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong className={shipping === 0 ? 'success-text' : ''}>{shipping === 0 ? 'Complimentary' : money(shipping)}</strong></div><div><span>Discount{activeCoupon && ` · ${activeCoupon.code}`}</span><strong className="success-text">−{money(discount)}</strong></div><div className="summary-total"><span>Total Amount</span><strong>{money(finalTotal)}</strong></div></div>
    {activeCoupon && <button className="text-button" onClick={clearCoupon}>Remove coupon</button>}
    {compact && <div className="summary-items">{items.map((item) => <p key={item.key}>{item.product.name} × {item.quantity}<strong>{money(item.product.price * item.quantity)}</strong></p>)}</div>}
  </aside>
}

function CouponForm() {
  const { applyCoupon, activeCoupon } = useStore()
  const [code, setCode] = useState('')
  const [feedback, setFeedback] = useState('')
  const [isError, setIsError] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const result = await applyCoupon(code)
    setIsError(Boolean(result.error))
    setFeedback(result.error ?? `Coupon ${result.coupon.code} applied.`)
  }
  return <><form className="coupon-form" onSubmit={submit}><label className="sr-only" htmlFor="coupon-code">Coupon code</label><input id="coupon-code" className="form-control" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Coupon code (ASSAM15)" disabled={Boolean(activeCoupon)} /><button className="button-outline" disabled={Boolean(activeCoupon)}>Apply</button></form>{feedback && <p className={isError ? 'error-text' : 'success-text'} role={isError ? 'alert' : 'status'}>{feedback}</p>}</>
}

export function CartPage({ initialTab = 'bag' }) {
  const [tab, setTab] = useState(initialTab)
  const [couponDisplayTime] = useState(() => Date.now())
  const { items, updateQuantity, removeFromCart, wishlist, removeFromWishlist, moveWishlistToCart, catalog, coupons, categoryList } = useStore()
  const wishlisted = wishlist.map((id) => catalog.find((product) => product.id === id)).filter(Boolean)
  return <main className="page-wrap cart-page">
    <div className="cart-tabs" role="tablist"><button role="tab" aria-selected={tab === 'bag'} className={tab === 'bag' ? 'selected' : ''} onClick={() => setTab('bag')}>Shopping Bag ({items.reduce((sum, item) => sum + item.quantity, 0)})</button><button role="tab" aria-selected={tab === 'wishlist'} className={tab === 'wishlist' ? 'selected' : ''} onClick={() => setTab('wishlist')}>Wishlist ({wishlisted.length})</button><button role="tab" aria-selected={tab === 'offers'} className={tab === 'offers' ? 'selected' : ''} onClick={() => setTab('offers')}>Coupons & Offers</button></div>
    {tab === 'bag' && <div className="cart-layout"><section className="cart-lines" aria-label="Shopping bag">
      {items.length ? items.map((item) => { const stock = Math.min(item.product.stock, item.product.variantStock?.find((option) => option.name === item.variant)?.stock ?? item.product.stock); return <article className="cart-line" key={item.key}><Link to={`/product/${item.product.slug}`}><img src={item.product.image} alt={item.product.name} /></Link><div className="cart-line-content"><div className="cart-line-main"><div><Link className="cart-product-name" to={`/product/${item.product.slug}`}>{item.product.name}</Link><p>Color: {item.color || item.product.colorOptions?.[0] || 'As shown'} · {item.variant || item.product.variants?.[0] || 'One Size'}</p></div><strong>{money(item.product.price * item.quantity)}</strong></div><div className="cart-line-bottom"><div className="quantity-control small"><button aria-label="Decrease quantity" onClick={() => updateQuantity(item.key, item.quantity - 1)}><Minus size={14} /></button><span>{item.quantity}</span><button aria-label="Increase quantity" disabled={item.quantity >= stock} onClick={() => updateQuantity(item.key, item.quantity + 1)}><Plus size={14} /></button></div><div><button className="text-button" onClick={() => { removeFromCart(item.key); }}>Remove</button></div></div></div></article>}) : <div className="empty-state"><ShoppingBag size={30} /><h2>Your bag is waiting for a weave.</h2><p>Discover handwoven treasures from Assam.</p><Link className="button-primary" to="/shop">Explore Collection</Link></div>}
    </section>{items.length > 0 && <div><OrderSummary /><Link className="button-primary checkout-link" to="/checkout">Proceed to Checkout</Link></div>}</div>}
    {tab === 'wishlist' && <section className="wishlist-grid">{wishlisted.length ? wishlisted.map((product) => <article className="wishlist-card" key={product.id}><Link to={`/product/${product.slug}`}><img src={product.image} alt={product.name} loading="lazy" /></Link><h2><Link to={`/product/${product.slug}`}>{product.name}</Link></h2><p>{money(product.price)}</p><span className="stock-status">{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span><div><button className="button-primary" disabled={!product.stock} onClick={() => moveWishlistToCart(product.id)}>Move to Cart</button><button aria-label={`Remove ${product.name} from wishlist`} onClick={() => removeFromWishlist(product.id)}><Heart size={17} fill="currentColor" /></button></div></article>) : <div className="empty-state full-span"><Heart size={30} /><h2>Your wishlist is empty.</h2><Link to="/shop" className="button-primary">Explore Collection</Link></div>}</section>}
    {tab === 'offers' && <section className="coupon-grid">{coupons.filter((coupon) => coupon.active !== false && (!coupon.starts_at || new Date(coupon.starts_at).getTime() <= couponDisplayTime) && new Date(coupon.expires_at).getTime() >= couponDisplayTime).map((coupon) => { const eligibleCategories = (coupon.category_slugs ?? []).map((slug) => categoryList.find((category) => category.slug === slug)?.name ?? slug); return <article key={coupon.code}><div><strong>{coupon.code}</strong><span>Valid till {new Date(coupon.expires_at).toLocaleDateString('en-IN')}</span></div><h2>{coupon.label}</h2><p>{eligibleCategories.length ? `Applicable to ${eligibleCategories.join(' and ')} on orders above ${money(coupon.minimum_amount)}.` : coupon.first_order_only ? 'Welcome privilege on your first ABHIPRAY order.' : `Save ${coupon.discount_percent}% on eligible orders.`}</p><button className="button-outline" onClick={() => { setTab('bag'); window.setTimeout(() => document.getElementById('coupon-code')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0) }}>Apply at checkout</button></article> })}</section>}
  </main>
}

const initialAddress = { fullName: '', email: '', phone: '', pin: '', state: '', district: '', city: '', street: '', landmark: '', addressType: 'Home' }
const COD_ENABLED = import.meta.env.VITE_COD_ENABLED !== 'false'
const allowedCodStates = (import.meta.env.VITE_COD_ALLOWED_STATES || 'Assam,Delhi,Karnataka,Maharashtra,West Bengal').split(',').map((state) => state.trim().toLowerCase())

export function CheckoutPage() {
  const [step, setStep] = useState(1)
  const [address, setAddress] = useState(initialAddress)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [savedAddressId, setSavedAddressId] = useState('')
  const [shipping, setShipping] = useState('standard')
  const [payment, setPayment] = useState('cod')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(null)
  const [busy, setBusy] = useState(false)
  const { user } = useAuth()
  const { items, total, shipping: standardShipping, activeCoupon, clearCart, setOrders } = useStore()
  const submissionRef = useRef(false)
  const idempotencyKeyRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `cod-${Date.now()}-${Math.random().toString(36).slice(2)}`
  )
  useEffect(() => {
    if (!supabase || !user) {
      return
    }
    let active = true
    supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setError(error.message)
          return
        }
        setSavedAddresses(data ?? [])
      })
    return () => { active = false }
  }, [user])

  function selectSavedAddress(addressId) {
    setSavedAddressId(addressId)
    const selected = savedAddresses.find((entry) => entry.id === addressId)
    if (!selected) return
    setAddress((current) => ({
      ...current,
      fullName: selected.full_name,
      email: user?.email || current.email,
      phone: selected.phone,
      pin: selected.postal_code,
      state: selected.state,
      district: selected.district,
      city: selected.city,
      street: selected.street,
      landmark: selected.landmark || '',
      addressType: selected.label || 'Home',
    }))
  }
  const shippingAmount = shipping === 'express' ? 350 : standardShipping
  const checkoutTotal = total - standardShipping + shippingAmount
  const navigate = useNavigate()
  const codAllowed = COD_ENABLED && allowedCodStates.includes(address.state.toLowerCase())
  function updateAddress(event) {
    const { name, value } = event.target
    setAddress((current) => ({ ...current, [name]: value }))
  }
  async function saveCheckoutAddressAndContinue(event) {
    event.preventDefault()
    setError('')
    if (supabase && user) {
      if (savedAddresses.length === 0) {
        await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id)
      }
      const { error: saveError } = await supabase.from('addresses').insert({
        user_id: user.id,
        full_name: address.fullName.trim(),
        phone: address.phone.replace(/\D/g, '').slice(-10),
        street: address.street.trim(),
        landmark: address.landmark.trim() || null,
        city: address.city.trim(),
        district: address.district.trim(),
        state: address.state.trim(),
        postal_code: address.pin.trim(),
        label: address.addressType,
        is_default: savedAddresses.length === 0,
      })
      if (saveError) {
        setError(saveError.message)
        return
      }
    }
    nextStep(3)
  }
  function nextStep(next) {
    setError('')
    if (next === 2 && !user && !address.email && step === 1) {
      setStep(2)
      return
    }
    if (next === 3 && (!address.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email) || !/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, '').slice(-10)) || !/^\d{6}$/.test(address.pin) || !address.state.trim() || !address.city.trim() || !address.street.trim())) {
      setError('Complete the required address fields. Enter a valid email, 10-digit mobile number and 6-digit PIN code.')
      return
    }
    if (next === 4 && payment !== 'cod') {
      setError('Online payment is unavailable until a verified payment gateway and backend credentials are configured. Select Cash on Delivery where eligible.')
      return
    }
    if (next === 4 && !codAllowed) {
      setError('Cash on Delivery is not available for this address. Change the delivery state or configure an eligible online payment provider.')
      return
    }
    setStep(next)
  }
  async function placeOrder() {
    if (!items.length) { setError('Your bag is empty. Add a product before placing an order.'); return }
    if (submissionRef.current) return
    submissionRef.current = true
    setBusy(true)
    setError('')
    const payload = {
      idempotency_key: idempotencyKeyRef.current,
      items: items.map((item) => ({ product_id: item.productId, quantity: item.quantity, variant: item.variant, color: item.color })),
      address,
      shipping_method: shipping,
      payment_method: payment,
      coupon_code: activeCoupon?.code ?? null,
    }
    let order
    if (!supabaseConfigured || !supabase) {
      setError('Secure checkout is unavailable until Supabase is configured.')
      setBusy(false)
      return
    }
    try {
      order = await placeCodOrder(payload)
    } catch (orderError) {
      submissionRef.current = false
      setError(orderError?.message ?? 'The order could not be confirmed.')
      setBusy(false)
      return
    }
    submissionRef.current = false
    setOrders((current) => [order, ...current])
    setConfirmed(order)
    clearCart()
    setStep(5)
    setBusy(false)
  }
  const stepNames = ['Account', 'Address', 'Shipping', 'Payment', 'Confirmed']
  return <main className="page-wrap checkout-page">
    <div className="checkout-head"><Link to="/cart">← Back to Bag</Link><span>ABHIPRAY</span><span className="secure-label">♙ Secure Checkout</span></div>
    <nav className="checkout-steps" aria-label="Checkout steps">{stepNames.map((name, index) => <button key={name} className={step >= index + 1 ? 'active' : ''} onClick={() => index + 1 < step && setStep(index + 1)} disabled={index + 1 > step}>{index + 1}. {name}</button>)}</nav>
    <div className="checkout-layout"><div className="checkout-content">
      {step === 1 && <section className="checkout-panel"><h1>Step 1: Account or Guest Checkout</h1><div className="account-step-grid"><form onSubmit={(event) => { event.preventDefault(); navigate('/login?redirect=%2Fcheckout') }}><h2>Sign In to ABHIPRAY</h2><label className="form-label">Email address<input className="form-control" type="email" autoComplete="email" value={address.email} onChange={(event) => setAddress((old) => ({ ...old, email: event.target.value }))} required /></label><p className="muted">Continue with your ABHIPRAY account to use saved delivery addresses.</p><button className="button-primary">Sign In & Continue</button></form><div><h2>Continue as Guest</h2><p>Checkout swiftly without creating an account. You can save your details after placing the order.</p><label className="form-label">Email for order updates<input className="form-control" type="email" required value={address.email} onChange={(event) => setAddress((old) => ({ ...old, email: event.target.value }))} /></label><button className="button-secondary" onClick={() => nextStep(2)}>Continue as Guest</button></div></div></section>}
      {step === 2 && <section className="checkout-panel"><h1>Step 2: Delivery Address</h1>
        {user && savedAddresses.length > 0 && <label className="form-label">Use a saved address
          <select className="form-control" value={savedAddressId} onChange={(event) => selectSavedAddress(event.target.value)}>
            <option value="">Enter a new address</option>
            {savedAddresses.map((saved) => <option key={saved.id} value={saved.id}>{saved.full_name} · {saved.street}, {saved.city}</option>)}
          </select>
        </label>}
        <form className="form-grid" onSubmit={saveCheckoutAddressAndContinue}>
        {[['fullName', 'Full Name', 'text'], ['email', 'Email Address', 'email'], ['phone', 'Mobile Number', 'tel'], ['pin', 'PIN Code', 'text'], ['state', 'State', 'text'], ['district', 'District', 'text'], ['city', 'City', 'text'], ['street', 'House Number & Street Address', 'text'], ['landmark', 'Landmark', 'text']].map(([name, label, type]) => <label className={`form-label ${name === 'street' || name === 'landmark' ? 'full-span' : ''}`} key={name}>{label}<input className="form-control" name={name} type={type} required={name !== 'landmark'} maxLength={name === 'pin' ? 6 : undefined} value={address[name]} onChange={updateAddress} /></label>)}
        <div className="address-controls full-span"><div><label><input type="radio" name="addressType" value="Home" checked={address.addressType === 'Home'} onChange={updateAddress} /> Home</label><label><input type="radio" name="addressType" value="Office" checked={address.addressType === 'Office'} onChange={updateAddress} /> Office</label></div><button className="button-primary">Save & Continue</button></div>
      </form></section>}
      {step === 3 && <section className="checkout-panel"><h1>Step 3: Shipping Method</h1><div className="shipping-options"><label className={shipping === 'standard' ? 'chosen' : ''}><input type="radio" name="shipping" checked={shipping === 'standard'} onChange={() => setShipping('standard')} /><span><strong>Standard Insured Delivery</strong><small>Estimated delivery: 5–7 business days</small></span><b>{standardShipping === 0 ? 'Free' : money(standardShipping)}</b></label><label className={shipping === 'express' ? 'chosen' : ''}><input type="radio" name="shipping" checked={shipping === 'express'} onChange={() => setShipping('express')} /><span><strong>Express Air Dispatch</strong><small>Estimated delivery: 2–3 business days</small></span><b>₹350</b></label></div><div className="step-actions"><button className="button-secondary" onClick={() => setStep(2)}>Back</button><button className="button-primary" onClick={() => nextStep(4)}>Continue to Payment</button></div></section>}
      {step === 4 && <section className="checkout-panel"><h1>Step 4: Payment</h1><div className="shipping-options payment-options">
        {['upi', 'card', 'netbanking'].map((method) => <label key={method} className={payment === method ? 'chosen' : ''}><input type="radio" name="payment" checked={payment === method} onChange={() => setPayment(method)} /><span><strong>{method === 'upi' ? 'UPI (GPay, PhonePe, BHIM)' : method === 'card' ? 'Credit / Debit Card' : 'Net Banking'}</strong><small>Requires a configured, verified payment gateway</small></span><span className="gateway-needed">Not configured</span></label>)}
        <label className={payment === 'cod' ? 'chosen' : ''}><input type="radio" name="payment" checked={payment === 'cod'} onChange={() => setPayment('cod')} /><span><strong>Cash on Delivery</strong><small>Available in eligible regions only</small></span><b>{codAllowed ? 'Available' : 'Not eligible'}</b></label>
      </div>{!codAllowed && <p className="error-text">COD is disabled for this delivery region. Eligibility can be configured with VITE_COD_ENABLED and VITE_COD_ALLOWED_STATES.</p>}<div className="step-actions"><button className="button-secondary" onClick={() => setStep(3)}>Back</button><button className="button-primary" disabled={!codAllowed || payment !== 'cod' || busy} onClick={placeOrder}>{busy ? 'Placing Order…' : `Place Order · ${money(checkoutTotal)}`}</button></div></section>}
      {step === 5 && confirmed && <section className="checkout-panel confirmation-panel"><div className="confirmed-title"><Check size={30} /><div><span className="eyebrow">Order Received</span><h1>Thank You, {address.fullName || 'Customer'}!</h1></div></div><p>Your order has been recorded. Payment is <strong>due on delivery</strong>; no online payment has been taken.</p><div className="confirmation-details"><div><span>Order ID</span><strong>{confirmed.id}</strong></div><div><span>Order Date</span><strong>{new Date(confirmed.created_at).toLocaleDateString('en-IN')}</strong></div><div><span>Payment Status</span><strong>Due on delivery</strong></div><div><span>Estimated Delivery</span><strong>5–7 business days</strong></div></div><Link to="/account/orders" className="button-primary">View Order History</Link><Link to="/shop" className="button-secondary">Continue Shopping</Link></section>}
      {error && <p className="checkout-error" role="alert">{error}</p>}
    </div><div><OrderSummary compact shippingMethod={shipping} /><p className="checkout-help">Your checkout is encrypted and your personal details are handled according to our <Link to="/privacy-policy">Privacy Policy</Link>.</p></div></div>
  </main>
}
