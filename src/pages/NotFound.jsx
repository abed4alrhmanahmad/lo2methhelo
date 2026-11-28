import { Link } from 'react-router-dom'
import './NotFound.css'
import { Flourish } from '../components/Icons'

export default function NotFound() {
  return (
    <section className="notfound">
      <div className="container notfound-inner">
        <span className="nf-flourish"><Flourish width={180} /></span>
        <h1 className="nf-code">404</h1>
        <h2 className="nf-title">الصفحة غير موجودة</h2>
        <p className="nf-text">عذراً، الصفحة التي تبحث عنها غير متوفرة أو تم نقلها. دعنا نعيدك إلى الحلاوة!</p>
        <div className="nf-actions">
          <Link to="/" className="btn-gold">العودة للرئيسية</Link>
          <Link to="/products" className="btn-outline-dark">تصفّح المنتجات</Link>
        </div>
      </div>
    </section>
  )
}
