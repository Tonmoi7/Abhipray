import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import { appUrl } from '../lib/navigation'

const pageMeta = {
  '/': ['ABHIPRAY — The Elegance of Assam, Woven with Love', 'Discover authentic Assamese handloom, Muga, Pat and Eri silk Mekhela Sador, sarees and ethnic fashion.'],
  '/shop': ['Shop Handwoven Collections — ABHIPRAY', 'Explore authentic Assamese silk Mekhela Sadors, sarees, blouses, kurtis and accessories.'],
  '/cart': ['Shopping Bag & Wishlist — ABHIPRAY', 'Review your ABHIPRAY shopping bag, saved products and offers.'],
  '/wishlist': ['Shopping Bag & Wishlist — ABHIPRAY', 'Review your ABHIPRAY shopping bag, saved products and offers.'],
  '/checkout': ['Secure Checkout — ABHIPRAY', 'Complete your ABHIPRAY order using available payment options.'],
  '/about': ['Our Heritage — ABHIPRAY', 'Discover the handloom heritage and craft behind ABHIPRAY.'],
  '/contact': ['Contact ABHIPRAY', 'Contact ABHIPRAY customer care about handloom collections and orders.'],
}

export default function Seo() {
  const { pathname } = useLocation()
  const { catalog } = useStore()
  useEffect(() => {
    const slug = pathname.split('/').filter(Boolean).at(-1)
    const product = pathname.startsWith('/product/') ? catalog.find((entry) => entry.slug === slug) : null
    const [title, description] = product
      ? [`${product.name} — ABHIPRAY`, `${product.descriptionShort}. Shop authentic Assamese handwoven products from ABHIPRAY.`]
      : pageMeta[pathname] ?? [`${slug ? slug.replaceAll('-', ' ') : 'Customer Account'} — ABHIPRAY`, 'Shop authentic Assamese handloom and ethnic fashion at ABHIPRAY.']
    document.title = title
    const setMeta = (selector, attribute, value) => {
      let tag = document.head.querySelector(selector)
      if (!tag) {
        tag = document.createElement('meta')
        document.head.appendChild(tag)
      }
      tag.setAttribute(attribute, value)
    }
    setMeta('meta[name="description"]', 'name', 'description')
    document.head.querySelector('meta[name="description"]').setAttribute('content', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url')
    document.head.querySelector('meta[property="og:url"]').setAttribute('content', appUrl(pathname))
    setMeta('meta[property="og:image"]', 'property', 'og:image')
    document.head.querySelector('meta[property="og:image"]').setAttribute(
      'content',
      new URL(product?.image ?? `${import.meta.env.BASE_URL}images/hero-mekhela.jpg`, window.location.origin).href,
    )
    setMeta('meta[property="og:title"]', 'property', 'og:title')
    document.head.querySelector('meta[property="og:title"]').setAttribute('content', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description')
    document.head.querySelector('meta[property="og:description"]').setAttribute('content', description)
    setMeta('meta[property="og:type"]', 'property', 'og:type')
    document.head.querySelector('meta[property="og:type"]').setAttribute('content', product ? 'product' : 'website')
    setMeta('meta[property="og:image"]', 'property', 'og:image')
    document.head.querySelector('meta[property="og:image"]').setAttribute('content', product?.image ?? new URL(`${import.meta.env.BASE_URL}images/hero-mekhela.jpg`, window.location.origin).href)
    setMeta('meta[name="robots"]', 'name', 'robots')
    document.head.querySelector('meta[name="robots"]').setAttribute('content', pathname.startsWith('/account') || ['/cart', '/wishlist', '/checkout', '/login', '/register', '/reset-password'].includes(pathname) ? 'noindex,nofollow' : 'index,follow')
    let productSchema = document.head.querySelector('#product-structured-data')
    if (product) {
      if (!productSchema) {
        productSchema = document.createElement('script')
        productSchema.id = 'product-structured-data'
        productSchema.type = 'application/ld+json'
        document.head.appendChild(productSchema)
      }
      productSchema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description ?? product.descriptionShort,
        image: product.gallery ?? [product.image],
        sku: product.sku,
        brand: { '@type': 'Brand', name: 'ABHIPRAY' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: product.price,
          availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: `${window.location.origin}${pathname}`,
        },
        ...(product.rating && product.reviewCount ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        } : {}),
      })
    } else {
      productSchema?.remove()
    }
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = appUrl(pathname)
  }, [pathname, catalog])
  return null
}
