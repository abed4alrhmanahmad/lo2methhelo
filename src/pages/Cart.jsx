import { Link } from 'react-router-dom'
import './Cart.css'
import PageBanner from '../components/PageBanner'
import { useCart } from '../context/CartContext'
import { CURRENCY } from '../data/content'
import { PlusIcon, MinusIcon, TrashIcon, CartIcon, ChevronLeft } from '../components/Icons'

export default function Cart() {
  const { items, subtotal, setQty, removeItem, count } = useCart()

  if (items.length === 0) {
    return (
      <>
        <PageBanner title="سلة التسوق" crumbs={[{ label: 'السلة' }]} />
        <div className="container page">
          <div className="empty-state">
            <div className="empty-icon"><CartIcon size={38} /></div>
            <h2>سلة التسوق فارغة</h2>
            <p>لم تقم بإضافة أي منتجات بعد. تصفّح تشكيلتنا وابدأ التسوق!</p>
            <Link to="/products" className="btn-gold">ابدأ التسوق</Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <PageBanner title="سلة التسوق" subtitle={`لديك ${count} منتج في السلة`} crumbs={[{ label: 'السلة' }]} />
      <div className="container page cart-page">
        <div className="cart-grid">
          <div className="cart-items">
            <div className="cart-head">
              <span>المنتج</span>
              <span>السعر</span>
              <span>الكمية</span>
              <span>المجموع</span>
              <span></span>
            </div>

            {items.map((item) => (
              <div className="cart-row" key={item.id}>
                <div className="cart-product">
                  <Link to={`/products/${item.slug}`} className="cart-thumb">
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <Link to={`/products/${item.slug}`} className="cart-pname">{item.name}</Link>
                </div>
                <div className="cart-cell" data-label="السعر">{item.price} {CURRENCY}</div>
                <div className="cart-cell" data-label="الكمية">
                  <div className="qty-selector small">
                    <button onClick={() => setQty(item.id, item.qty - 1)} aria-label="إنقاص"><MinusIcon size={14} /></button>
                    <span className="qty-value">{item.qty}</span>
                    <button onClick={() => setQty(item.id, item.qty + 1)} aria-label="زيادة"><PlusIcon size={14} /></button>
                  </div>
                </div>
                <div className="cart-cell cart-total" data-label="المجموع">{item.price * item.qty} {CURRENCY}</div>
                <button className="cart-remove" onClick={() => removeItem(item.id)} aria-label="حذف المنتج">
                  <TrashIcon size={18} />
                </button>
              </div>
            ))}

            <Link to="/products" className="continue-shopping">
              <ChevronLeft size={16} />
              متابعة التسوق
            </Link>
          </div>

          <aside className="cart-summary">
            <h3>ملخص الطلب</h3>
            <div className="summary-row"><span>المجموع الفرعي</span><span>{subtotal} {CURRENCY}</span></div>
            <div className="summary-row"><span>الشحن</span><span className="muted">يُحتسب عند الدفع</span></div>
            <div className="summary-row total"><span>الإجمالي</span><span>{subtotal} {CURRENCY}</span></div>
            <Link to="/checkout" className="btn-gold btn-block">إتمام الطلب</Link>
            <p className="summary-note">الأسعار تجريبية لأغراض العرض.</p>
          </aside>
        </div>
      </div>
    </>
  )
}
