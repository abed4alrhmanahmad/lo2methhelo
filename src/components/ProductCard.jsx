import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CartSmall, CheckIcon } from './Icons'
import { useCart } from '../context/CartContext'
import { CURRENCY } from '../data/content'

export default function ProductCard({ product, showPrice = true }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  const handleAdd = (e) => {
    e.preventDefault()
    addItem(product, 1)
    setAdded(true)
    setTimeout(() => setAdded(false), 1300)
  }

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`} className="product-media" aria-label={product.name}>
        <div className="product-img">
          <img src={product.image} alt={product.name} loading="lazy" />
        </div>
        {product.oldPrice && <span className="product-badge">عرض</span>}
      </Link>

      <Link to={`/products/${product.slug}`} className="product-name-link">
        <h3 className="product-name">{product.name}</h3>
      </Link>

      {showPrice && (
        <div className="product-price">
          <span className="price-now">{product.price} {CURRENCY}</span>
          {product.oldPrice && (
            <span className="price-old">{product.oldPrice} {CURRENCY}</span>
          )}
        </div>
      )}

      <button
        className={`btn-gold product-add${added ? ' is-added' : ''}`}
        type="button"
        onClick={handleAdd}
      >
        {added ? <CheckIcon size={17} /> : <CartSmall size={17} />}
        {added ? 'تمت الإضافة' : 'أضف إلى السلة'}
      </button>
    </article>
  )
}
