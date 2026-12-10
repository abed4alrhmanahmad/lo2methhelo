import { Link } from 'react-router-dom'
import './LatestProducts.css'
import { useContent } from '../context/ContentContext'
import ProductCard from './ProductCard'
import { ChevronLeft } from './Icons'

export default function LatestProducts() {
  const { getLatest, section } = useContent()
  const s = section('latest')
  if (s.is_visible === false) return null
  const latest = getLatest()
  return (
    <section className="section products-section" id="products">
      <div className="container">
        <div className="section-head">
          <span className="rule left" />
          <h2>{s.title || 'أحدث المنتجات'}</h2>
          <span className="rule" />
        </div>
        <div className="products-grid">
          {latest.map((p) => (
            <ProductCard key={p.id} product={p} showPrice={false} />
          ))}
        </div>
        <div className="products-more">
          <Link to="/products" className="btn-outline-dark">
            عرض جميع المنتجات
            <ChevronLeft size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
