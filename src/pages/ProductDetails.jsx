import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import './ProductDetails.css'
import { CURRENCY } from '../data/content'
import { useContent } from '../context/ContentContext'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import {
  ChevronLeft, PlusIcon, MinusIcon, CartSmall, CheckIcon,
  TruckIcon, LeafIcon, StarIcon
} from '../components/Icons'

export default function ProductDetails() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { getProductBySlug, getRelated, categoryName } = useContent()
  const product = getProductBySlug(slug)
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  if (!product) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h2>المنتج غير موجود</h2>
          <p>عذراً، لم نتمكن من العثور على هذا المنتج.</p>
          <Link to="/products" className="btn-gold">تصفّح المنتجات</Link>
        </div>
      </div>
    )
  }

  const related = getRelated(product)

  const addToCart = () => {
    addItem(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1400)
  }
  const buyNow = () => { addItem(product, qty); navigate('/cart') }

  return (
    <div className="container page product-details">
      <nav className="breadcrumbs light" aria-label="مسار التنقل">
        <Link to="/">الرئيسية</Link>
        <span className="crumb"><ChevronLeft size={13} /><Link to="/products">المنتجات</Link></span>
        <span className="crumb"><ChevronLeft size={13} /><span className="current">{product.name}</span></span>
      </nav>

      <div className="pd-grid">
        <div className="pd-gallery">
          <div className="pd-main-img">
            <img src={product.image} alt={product.name} />
            {product.oldPrice && <span className="pd-badge">عرض خاص</span>}
          </div>
          <div className="pd-thumbs">
            <button className="pd-thumb active" aria-label="صورة المنتج">
              <img src={product.image} alt="" />
            </button>
          </div>
        </div>

        <div className="pd-info">
          <Link to={`/products?category=${product.category}`} className="pd-cat">
            {categoryName(product.category)}
          </Link>
          <h1 className="pd-name">{product.name}</h1>

          <div className="pd-rating" aria-label="تقييم">
            {Array.from({ length: 5 }).map((_, i) => <StarIcon key={i} size={16} />)}
            <span>(تقييمات العملاء)</span>
          </div>

          <div className="pd-price">
            <span className="price-now">{product.price} {CURRENCY}</span>
            {product.oldPrice && <span className="price-old">{product.oldPrice} {CURRENCY}</span>}
          </div>

          <p className="pd-short">{product.short}</p>
          <p className="pd-weight"><span>الحجم / الوزن:</span> {product.weight}</p>

          <div className="pd-actions">
            <div className="qty-selector" aria-label="الكمية">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="إنقاص"><MinusIcon /></button>
              <span className="qty-value">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="زيادة"><PlusIcon /></button>
            </div>
            <button className={`btn-gold pd-add${added ? ' is-added' : ''}`} onClick={addToCart}>
              {added ? <CheckIcon size={18} /> : <CartSmall size={18} />}
              {added ? 'تمت الإضافة' : 'أضف إلى السلة'}
            </button>
            <button className="btn-dark pd-buy" onClick={buyNow}>اشترِ الآن</button>
          </div>

          <ul className="pd-perks">
            <li><LeafIcon size={20} /> مكوّنات طازجة بدون مواد حافظة</li>
            <li><TruckIcon size={20} /> توصيل سريع للطلبات</li>
          </ul>
        </div>
      </div>

      <section className="pd-description">
        <h2 className="inner-title">وصف المنتج</h2>
        <p>{product.description}</p>
      </section>

      {related.length > 0 && (
        <section className="pd-related">
          <h2 className="inner-title center">منتجات ذات صلة</h2>
          <div className="shop-grid related-grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
