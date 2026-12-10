import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import './Products.css'
import PageBanner from '../components/PageBanner'
import ProductCard from '../components/ProductCard'
import { sortOptions } from '../data/content'
import { useContent } from '../context/ContentContext'
import { SearchIcon } from '../components/Icons'
import bannerImg from '../assets/images/cat-baklava.jpg'

export default function Products() {
  const { products, categories, block } = useContent()
  const cb = block('page.products', {}).banner || {}
  const [params, setParams] = useSearchParams()
  const search = params.get('search') || ''
  const category = params.get('category') || 'all'
  const sort = params.get('sort') || 'default'

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'all' && value !== 'default') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    let list = products.slice()
    if (category !== 'all') list = list.filter((p) => p.category === category)
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.short.toLowerCase().includes(q)
      )
    }
    switch (sort) {
      case 'price-asc': list.sort((a, b) => a.price - b.price); break
      case 'price-desc': list.sort((a, b) => b.price - a.price); break
      case 'name': list.sort((a, b) => a.name.localeCompare(b.name, 'ar')); break
      default: break
    }
    return list
  }, [products, category, search, sort])

  return (
    <>
      <PageBanner
        title={cb.title || 'منتجاتنا'}
        subtitle={cb.subtitle || 'تشكيلة كاملة من حلوياتنا الفاخرة المحضّرة طازجة بعناية'}
        crumbs={[{ label: 'المنتجات' }]}
        image={cb.image_url || bannerImg}
        visible={cb.visible}
      />

      <div className="container page products-page">
        <div className="shop-toolbar">
          <form className="shop-search" onSubmit={(e) => e.preventDefault()}>
            <SearchIcon />
            <input
              type="text"
              placeholder="ابحث عن منتج..."
              value={search}
              onChange={(e) => update('search', e.target.value)}
              aria-label="بحث"
            />
          </form>
          <div className="shop-sort">
            <label htmlFor="sort">ترتيب:</label>
            <select id="sort" value={sort} onChange={(e) => update('sort', e.target.value)}>
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="category-chips">
          <button
            className={`chip${category === 'all' ? ' active' : ''}`}
            onClick={() => update('category', 'all')}
          >
            الكل
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`chip${category === c.id ? ' active' : ''}`}
              onClick={() => update('category', c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <p className="results-count">
          عدد المنتجات: <strong>{filtered.length}</strong>
          {search && <> — نتائج البحث عن «{search}»</>}
        </p>

        {filtered.length > 0 ? (
          <div className="shop-grid">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon"><SearchIcon size={34} /></div>
            <h2>لا توجد منتجات مطابقة</h2>
            <p>جرّب تعديل كلمات البحث أو اختيار فئة أخرى.</p>
            <button className="btn-gold" onClick={() => setParams({}, { replace: true })}>
              إعادة ضبط الفلاتر
            </button>
          </div>
        )}
      </div>
    </>
  )
}
