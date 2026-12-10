import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import './Checkout.css'
import PageBanner from '../components/PageBanner'
import { useCart } from '../context/CartContext'
import { useCustomerAuth } from '../context/CustomerAuthContext'
import { customerApi } from '../api/customerApi'
import { CURRENCY } from '../data/content'
import { api } from '../api/client'
import { CheckCircle, TruckIcon } from '../components/Icons'

const payments = [
  { id: 'cod', label: 'الدفع عند الاستلام', desc: 'ادفع نقداً عند استلام طلبك' },
  { id: 'card', label: 'بطاقة ائتمان', desc: 'تُعرض طرق الدفع الإلكتروني عند التفعيل' },
  { id: 'wallet', label: 'محفظة إلكترونية', desc: 'سيتم إضافتها قريباً' }
]

export default function Checkout() {
  const { items, subtotal, clear } = useCart()
  const { isAuthenticated, customer } = useCustomerAuth()
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '', notes: '' })
  const [payment, setPayment] = useState('cod')
  const [errors, setErrors] = useState({})
  const [placed, setPlaced] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [addresses, setAddresses] = useState([])

  // Prefill name/phone for a logged-in customer and load saved addresses (UX only;
  // the order is linked to the account server-side via the session, not this form).
  useEffect(() => {
    if (!isAuthenticated) { setAddresses([]); return }
    if (customer) setForm((f) => ({ ...f, name: f.name || customer.name || '', phone: f.phone || customer.phone || '' }))
    let active = true
    customerApi.listAddresses().then((list) => { if (active) setAddresses(list || []) }).catch(() => {})
    return () => { active = false }
  }, [isAuthenticated, customer])

  const useAddress = (id) => {
    const a = addresses.find((x) => String(x.id) === String(id))
    if (!a) return
    setForm((f) => ({
      ...f,
      name: a.recipient_name || f.name,
      phone: a.phone || f.phone,
      city: a.city || f.city,
      address: [a.street, a.instructions].filter(Boolean).join(' — ') || f.address,
    }))
    setErrors({})
  }

  if (items.length === 0 && !placed) {
    return <Navigate to="/cart" replace />
  }

  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'الاسم مطلوب'
    if (!form.phone.trim()) e.phone = 'رقم الهاتف مطلوب'
    else if (!/^[0-9+\s-]{6,}$/.test(form.phone.trim())) e.phone = 'رقم هاتف غير صالح'
    if (!form.city.trim()) e.city = 'المدينة مطلوبة'
    if (!form.address.trim()) e.address = 'العنوان مطلوب'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await api.post('/orders', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
        payment_method: payment,
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
      })
      setPlaced({ orderNo: res.order_no, name: form.name })
      clear()
      window.scrollTo(0, 0)
    } catch (ex) {
      setSubmitError(ex.message || 'تعذّر إرسال الطلب، حاول مرة أخرى.')
    } finally {
      setSubmitting(false)
    }
  }

  if (placed) {
    return (
      <>
        <PageBanner title="تم استلام طلبك" crumbs={[{ label: 'إتمام الطلب' }]} />
        <div className="container page">
          <div className="order-success">
            <div className="success-icon"><CheckCircle size={64} /></div>
            <h2>شكراً لك {placed.name}!</h2>
            <p className="order-no">رقم الطلب: <strong>{placed.orderNo}</strong></p>
            <p className="success-text">
              تم تسجيل طلبك بنجاح. سيتواصل معك فريقنا قريباً لتأكيد التفاصيل والتوصيل.
            </p>
            <div className="success-actions">
              <Link to="/products" className="btn-gold">متابعة التسوق</Link>
              <Link to="/" className="btn-outline-dark">العودة للرئيسية</Link>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <PageBanner title="إتمام الطلب" subtitle="أكمل معلومات التوصيل لإتمام طلبك" crumbs={[{ label: 'السلة', to: '/cart' }, { label: 'إتمام الطلب' }]} />
      <div className="container page checkout-page">
        <form className="checkout-grid" onSubmit={submit} noValidate>
          <div className="checkout-main">
            <section className="info-card checkout-section">
              <h3 className="inner-title">معلومات العميل</h3>
              {addresses.length > 0 && (
                <div className="field full saved-address-pick">
                  <label>اختر عنواناً محفوظاً</label>
                  <select defaultValue="" onChange={(e) => useAddress(e.target.value)}>
                    <option value="" disabled>— عناويني المحفوظة —</option>
                    {addresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.city} — {a.street}{a.is_default ? ' (افتراضي)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="form-grid">
                <div className={`field${errors.name ? ' invalid' : ''}`}>
                  <label>الاسم الكامل <span className="req">*</span></label>
                  <input value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="أدخل اسمك" />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </div>
                <div className={`field${errors.phone ? ' invalid' : ''}`}>
                  <label>رقم الهاتف <span className="req">*</span></label>
                  <input value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="+961 ..." inputMode="tel" />
                  {errors.phone && <span className="error-text">{errors.phone}</span>}
                </div>
                <div className={`field${errors.city ? ' invalid' : ''}`}>
                  <label>المدينة <span className="req">*</span></label>
                  <input value={form.city} onChange={(e) => setField('city', e.target.value)} placeholder="المدينة" />
                  {errors.city && <span className="error-text">{errors.city}</span>}
                </div>
                <div className={`field${errors.address ? ' invalid' : ''}`}>
                  <label>العنوان التفصيلي <span className="req">*</span></label>
                  <input value={form.address} onChange={(e) => setField('address', e.target.value)} placeholder="الحي، الشارع، رقم المبنى" />
                  {errors.address && <span className="error-text">{errors.address}</span>}
                </div>
                <div className="field full">
                  <label>ملاحظات إضافية</label>
                  <textarea value={form.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="أي تعليمات خاصة بالتوصيل..." />
                </div>
              </div>
            </section>

            <section className="info-card checkout-section delivery-note">
              <div className="delivery-icon"><TruckIcon size={24} /></div>
              <div>
                <h4>معلومات التوصيل</h4>
                <p>يتم تجهيز الطلبات طازجة والتوصيل خلال يوم إلى يومين عمل حسب المنطقة. تُحتسب رسوم التوصيل حسب الموقع.</p>
              </div>
            </section>

            <section className="info-card checkout-section">
              <h3 className="inner-title">طريقة الدفع</h3>
              <div className="payment-options">
                {payments.map((p) => (
                  <label key={p.id} className={`payment-option${payment === p.id ? ' selected' : ''}`}>
                    <input type="radio" name="payment" value={p.id} checked={payment === p.id} onChange={() => setPayment(p.id)} />
                    <span className="radio-dot" />
                    <span className="payment-text"><strong>{p.label}</strong><small>{p.desc}</small></span>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <aside className="checkout-summary">
            <h3>ملخص الطلب</h3>
            <div className="summary-items">
              {items.map((i) => (
                <div className="summary-item" key={i.id}>
                  <img src={i.image} alt={i.name} />
                  <div className="summary-item-info">
                    <span className="si-name">{i.name}</span>
                    <span className="si-qty">الكمية: {i.qty}</span>
                  </div>
                  <span className="si-price">{i.price * i.qty} {CURRENCY}</span>
                </div>
              ))}
            </div>
            <div className="summary-row"><span>المجموع الفرعي</span><span>{subtotal} {CURRENCY}</span></div>
            <div className="summary-row"><span>الشحن</span><span className="muted">يُحدّد لاحقاً</span></div>
            <div className="summary-row total"><span>الإجمالي</span><span>{subtotal} {CURRENCY}</span></div>
            {submitError && <p className="error-text" role="alert">{submitError}</p>}
            <button type="submit" className="btn-gold btn-block" disabled={submitting}>
              {submitting ? 'جارٍ إرسال الطلب...' : 'تأكيد الطلب'}
            </button>
          </aside>
        </form>
      </div>
    </>
  )
}
