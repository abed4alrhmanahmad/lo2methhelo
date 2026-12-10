import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { api } from '../api/client'
import { siteFallback } from '../data/content'

const ContentContext = createContext(null)

// Map API product (snake_case DB fields) -> the shape existing components expect.
function mapProduct(p) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category_slug,
    price: p.price,
    oldPrice: p.old_price ?? undefined,
    image: p.image_url,
    short: p.short,
    description: p.description,
    weight: p.weight,
    isLatest: p.is_latest,
    isBestseller: p.is_bestseller,
  }
}

function mapCategory(c) {
  // Components key categories by `id` (used as the slug for filtering products).
  return { id: c.slug, name: c.name, image: c.image_url }
}

function mapSite(s) {
  if (!s) return siteFallback
  return {
    name: s.name,
    tagline: s.tagline,
    phoneDisplay: s.phone_display,
    phoneLink: s.phone_link,
    whatsapp: s.whatsapp,
    email: s.email,
    addressDisplay: s.address_display,
    hours: s.hours,
    socials: Array.isArray(s.socials) ? s.socials : [],
    logoUrl: s.logo_url || null,
    footerAbout: s.footer_about || '',
  }
}

export function ContentProvider({ children }) {
  const [state, setState] = useState({
    products: [],
    categories: [],
    faqs: [],
    site: siteFallback,
    blocks: {},
    banners: [],
    loading: true,
    error: null,
  })

  const load = useCallback(async (signal) => {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const [products, categories, faqs, settings, content] = await Promise.all([
        api.get('/products', { signal }),
        api.get('/categories', { signal }),
        api.get('/faqs', { signal }),
        api.get('/settings', { signal }),
        api.get('/content', { signal }),
      ])
      setState({
        products: products.map(mapProduct),
        categories: categories.map(mapCategory),
        faqs: faqs.map((f) => ({ id: f.id, q: f.question, a: f.answer })),
        site: mapSite(settings),
        blocks: content?.blocks || {},
        banners: content?.banners || [],
        loading: false,
        error: null,
      })
    } catch (err) {
      if (err.name === 'AbortError') return
      setState((s) => ({ ...s, loading: false, error: err.message || 'تعذّر تحميل المحتوى' }))
    }
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    load(ctrl.signal)
    return () => ctrl.abort()
  }, [load])

  const value = useMemo(() => {
    const { products, categories } = state
    return {
      ...state,
      reload: () => load(),
      // Content-block helpers.
      block: (key, fallback = {}) => state.blocks[key] || fallback,
      section: (name) => (state.blocks['home.sections'] || {})[name] || {},
      // Selectors mirror the previous content.js helpers.
      categoryName: (id) => categories.find((c) => c.id === id)?.name || '',
      getProductBySlug: (slug) => products.find((p) => p.slug === slug),
      getLatest: () => products.filter((p) => p.isLatest).slice(0, 4),
      getOffers: () => products.filter((p) => p.oldPrice),
      getRelated: (product, count = 4) =>
        products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, count),
    }
  }, [state, load])

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  const ctx = useContext(ContentContext)
  if (!ctx) throw new Error('useContent must be used within ContentProvider')
  return ctx
}
