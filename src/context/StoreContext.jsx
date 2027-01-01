import { useCallback, useEffect, useMemo, useState } from 'react'
import { categories as seedCategories, couponDefaults, products } from '../data/products'
import { supabase } from '../lib/supabase'
import StoreContext from './StoreContextObject'
import { localImageForCategory, localImageForProduct } from '../lib/images'

const readStorage = (key, fallback) => {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.error(`Unable to read ${key} from local storage:`, error)
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage('abhipray-cart-v1', []))
  const [wishlist, setWishlist] = useState(() => readStorage('abhipray-wishlist-v1', []))
  const [orders, setOrders] = useState(() => readStorage('abhipray-orders-v1', []))
  const [activeCoupon, setActiveCoupon] = useState(() => readStorage('abhipray-coupon-v1', null))
  const [coupons, setCoupons] = useState(couponDefaults)
  const [catalog, setCatalog] = useState(products)
  const [categoryList, setCategoryList] = useState(seedCategories)
  const [syncedUserId, setSyncedUserId] = useState(null)
  const [accountListsLoaded, setAccountListsLoaded] = useState(false)

  useEffect(() => { window.localStorage.setItem('abhipray-cart-v1', JSON.stringify(cart)) }, [cart])
  useEffect(() => { window.localStorage.setItem('abhipray-wishlist-v1', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { window.localStorage.setItem('abhipray-orders-v1', JSON.stringify(orders)) }, [orders])
  useEffect(() => { window.localStorage.setItem('abhipray-coupon-v1', JSON.stringify(activeCoupon)) }, [activeCoupon])
  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.auth.getUser().then(({ data }) => {
      if (alive) {
        setAccountListsLoaded(false)
        setSyncedUserId(data?.user?.id ?? null)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (alive) {
        setAccountListsLoaded(false)
        setSyncedUserId(session?.user?.id ?? null)
        if (event === 'SIGNED_OUT') {
          setCart([])
          setWishlist([])
        }
      }
    })
    return () => { alive = false; subscription.unsubscribe() }
  }, [])
  useEffect(() => {
    if (!supabase || !syncedUserId) return
    let alive = true
    async function loadAccountLists() {
      const { data: cart } = await supabase.from('carts').select('id').eq('user_id', syncedUserId).maybeSingle()
      if (!alive) return
      if (cart?.id) {
        const { data: lines } = await supabase.from('cart_items').select('product_id,variant,color,quantity').eq('cart_id', cart.id)
        if (alive && lines) {
          setCart(lines.map((line) => ({
            key: `${line.product_id}:${line.variant}:${line.color}`,
            productId: line.product_id,
            quantity: line.quantity,
            variant: line.variant,
            color: line.color,
          })))
        }
      }
      const { data: wishlist } = await supabase.from('wishlist_items').select('product_id,wishlists!inner(user_id)').eq('wishlists.user_id', syncedUserId)
      if (alive && wishlist) setWishlist(wishlist.map((line) => line.product_id))
      if (alive) setAccountListsLoaded(true)
    }
    loadAccountLists()
    return () => { alive = false }
  }, [syncedUserId])
  useEffect(() => {
    if (!supabase || !syncedUserId || !accountListsLoaded) return
    let alive = true
    async function syncCart() {
      const { data: cart, error: cartError } = await supabase.from('carts').upsert({ user_id: syncedUserId }, { onConflict: 'user_id' }).select('id').single()
      if (!alive || cartError || !cart?.id) return
      await supabase.from('cart_items').delete().eq('cart_id', cart.id)
      const lines = cartItems.map((item) => ({ cart_id: cart.id, product_id: item.productId, variant: item.variant, color: item.color, quantity: item.quantity }))
      if (lines.length) await supabase.from('cart_items').insert(lines)
    }
    const cartItems = cart
    syncCart()
    return () => { alive = false }
  }, [cart, syncedUserId, accountListsLoaded])
  useEffect(() => {
    if (!supabase || !syncedUserId || !accountListsLoaded) return
    let alive = true
    async function syncWishlist() {
      const { data: list, error } = await supabase.from('wishlists').upsert({ user_id: syncedUserId }, { onConflict: 'user_id' }).select('id').single()
      if (!alive || error || !list?.id) return
      await supabase.from('wishlist_items').delete().eq('wishlist_id', list.id)
      if (wishlist.length) await supabase.from('wishlist_items').insert(wishlist.map((productId) => ({ wishlist_id: list.id, product_id: productId })))
    }
    syncWishlist()
    return () => { alive = false }
  }, [wishlist, syncedUserId, accountListsLoaded])
  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.from('coupons').select('code, discount_percent, minimum_amount, category_slugs, first_order_only, starts_at, expires_at, active')
      .eq('active', true)
      .then(({ data, error }) => {
        if (error) {
          console.error('Unable to load current coupons:', error.message)
          return
        }
        if (alive && data?.length) setCoupons(data)
      })
    return () => { alive = false }
  }, [])
  useEffect(() => {
    if (!supabase) return
    let active = true
    async function loadCatalog() {
      const [productResult, categoryResult] = await Promise.all([
        supabase.from('products').select('*').eq('published', true),
        supabase.from('categories').select('slug, name, description, image_url').eq('active', true),
      ])
      if (productResult.error) {
        console.error('Unable to load the published catalog:', productResult.error.message)
        return
      }
      if (categoryResult.error) console.error('Unable to load product categories:', categoryResult.error.message)
      const ids = (productResult.data ?? []).map((product) => product.id)
      const [variantResult, imageResult] = ids.length ? await Promise.all([
        supabase.from('product_variants').select('product_id, name, stock').in('product_id', ids).eq('active', true),
        supabase.from('product_images').select('product_id, image_url, position').in('product_id', ids).order('position'),
      ]) : [{ data: [], error: null }, { data: [], error: null }]
      if (variantResult.error) console.error('Unable to load product options:', variantResult.error.message)
      if (imageResult.error) console.error('Unable to load product images:', imageResult.error.message)
      if (!active) return
      const variantRows = variantResult.data ?? []
      const imageRows = imageResult.data ?? []
      setCatalog((productResult.data ?? []).map((row) => {
        const seed = products.find((product) => product.id === row.id)
        const productVariants = variantRows.filter((variant) => variant.product_id === row.id)
        const gallery = imageRows.filter((image) => image.product_id === row.id).sort((a, b) => a.position - b.position).map((image) => image.image_url)
        return {
          ...seed,
          id: row.id,
          slug: row.slug,
          category: row.category_slug,
          name: row.name,
          description: row.description,
          descriptionShort: row.description_short,
          fabric: row.fabric,
          colorOptions: row.color_options?.length ? row.color_options : seed?.colorOptions ?? [],
          sku: row.sku,
          price: Number(row.price),
          compareAt: row.compare_at === null ? seed?.compareAt : Number(row.compare_at),
          stock: row.stock,
          image: row.image_url || seed?.image || localImageForProduct(row),
          gallery: gallery.length
            ? gallery
            : seed?.gallery ?? [row.image_url || seed?.image || localImageForProduct(row)],
          variants: productVariants.length ? productVariants.map((variant) => variant.name) : seed?.variants ?? [],
          variantStock: productVariants,
          featured: row.featured ?? seed?.featured ?? false,
          isNew: row.is_new ?? seed?.isNew ?? false,
        }
      }))
      if (categoryResult.data?.length) setCategoryList(categoryResult.data.map((category) => ({
        slug: category.slug,
        name: category.name,
        description: category.description,
        image: category.image_url || localImageForCategory(category.slug),
      })))
    }
    loadCatalog()
    return () => { active = false }
  }, [])

  const addToCart = useCallback((product, quantity = 1, variant = '', color = '') => {
    if (!product || !Number.isInteger(quantity) || quantity < 1) return false
    const selectedVariant = variant || product.variants?.find((name) => {
      const optionStock = product.variantStock?.find((option) => option.name === name)?.stock
      return optionStock === undefined ? product.stock > 0 : optionStock > 0
    }) || ''
    if (product.variants?.length && !product.variants.includes(selectedVariant)) return false
    const variantStock = product.variantStock?.find((option) => option.name === selectedVariant)?.stock
    const availableStock = Math.min(product.stock ?? 0, variantStock ?? product.stock ?? 0)
    if (availableStock < 1) return false
    const key = `${product.id}:${selectedVariant}:${color}`
    setCart((items) => {
      const current = items.find((item) => item.key === key)
      const nextQty = Math.min(availableStock, (current?.quantity ?? 0) + quantity)
      return current
        ? items.map((item) => item.key === key ? { ...item, quantity: nextQty } : item)
        : [...items, { key, productId: product.id, quantity: Math.min(quantity, availableStock), variant: selectedVariant, color }]
    })
    return true
  }, [])
  const updateQuantity = useCallback((key, quantity) => {
    if (!Number.isInteger(quantity)) return
    const productId = cart.find((item) => item.key === key)?.productId
    const product = catalog.find((entry) => entry.id === productId)
    const line = cart.find((item) => item.key === key)
    const variantStock = product?.variantStock?.find((option) => option.name === line?.variant)?.stock
    const stock = Math.min(product?.stock ?? quantity, variantStock ?? product?.stock ?? quantity)
    if (quantity < 1) {
      setCart((items) => items.filter((item) => item.key !== key))
      return
    }
    setCart((items) => items.map((item) => item.key === key ? { ...item, quantity: Math.min(quantity, stock ?? quantity) } : item))
  }, [cart, catalog])
  const removeFromCart = useCallback((key) => setCart((items) => items.filter((item) => item.key !== key)), [])
  const toggleWishlist = useCallback((productId) => {
    setWishlist((items) => items.includes(productId) ? items.filter((id) => id !== productId) : [...items, productId])
  }, [])
  const removeFromWishlist = useCallback((productId) => setWishlist((items) => items.filter((id) => id !== productId)), [])
  const moveWishlistToCart = useCallback((productId) => {
    const product = catalog.find((entry) => entry.id === productId)
    if (!product || !addToCart(product)) return false
    removeFromWishlist(productId)
    return true
  }, [catalog, addToCart, removeFromWishlist])

  const items = useMemo(() => cart.map((line) => ({
    ...line,
    product: catalog.find((product) => product.id === line.productId),
  })).filter((line) => line.product), [cart, catalog])
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const eligibleSubtotal = activeCoupon
    ? items.filter((item) => !activeCoupon.category_slugs?.length || activeCoupon.category_slugs.includes(item.product.category))
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    : 0
  const discount = activeCoupon && eligibleSubtotal >= Number(activeCoupon.minimum_amount)
    ? Math.round(eligibleSubtotal * Number(activeCoupon.discount_percent) / 100)
    : 0
  const shipping = subtotal >= 5000 || subtotal === 0 ? 0 : 250
  const total = Math.max(0, subtotal - discount + shipping)

  const applyCoupon = useCallback(async (value) => {
    const code = value.trim().toUpperCase()
    const coupon = coupons.find((entry) => entry.code.toUpperCase() === code)
    if (!coupon) return { error: 'That coupon code is not recognized.' }
    if (!coupon.active && coupon.active !== undefined) return { error: 'This coupon is no longer active.' }
    if (coupon.starts_at && new Date(coupon.starts_at).getTime() > Date.now()) return { error: 'This coupon is not active yet.' }
    if (new Date(coupon.expires_at).getTime() < Date.now()) return { error: 'This coupon has expired.' }
    if (coupon.first_order_only && orders.length > 0) return { error: 'This offer is available for your first order only.' }
    const eligible = items.filter((item) => !coupon.category_slugs?.length || coupon.category_slugs.includes(item.product.category))
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    if (eligible < Number(coupon.minimum_amount)) return { error: `Add eligible items worth ₹${Number(coupon.minimum_amount).toLocaleString('en-IN')} to use this coupon.` }
    setActiveCoupon(coupon)
    return { coupon }
  }, [coupons, items, orders])

  const value = useMemo(() => ({
    cart, items, wishlist, orders, setOrders, activeCoupon, coupons, catalog, categoryList,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotal, discount, shipping, total,
    addToCart, updateQuantity, removeFromCart, toggleWishlist,
    removeFromWishlist, moveWishlistToCart, applyCoupon,
    clearCoupon: () => setActiveCoupon(null),
    clearCart: () => { setCart([]); setActiveCoupon(null) },
  }), [cart, items, wishlist, orders, activeCoupon, coupons, catalog, categoryList, subtotal, discount, shipping, total, addToCart, updateQuantity, removeFromCart, toggleWishlist, removeFromWishlist, moveWishlistToCart, applyCoupon])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
