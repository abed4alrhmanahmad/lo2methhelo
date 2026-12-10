import { Link } from 'react-router-dom'
import './Offers.css'
import PageBanner from '../components/PageBanner'
import ProductCard from '../components/ProductCard'
import { useContent } from '../context/ContentContext'
import promoOffers from '../assets/images/promo-offers.jpg'
import bannerImg from '../assets/images/prod-nest.jpg'
import { ChevronLeft } from '../components/Icons'

export default function Offers() {
  const { getOffers, block } = useContent()
  const offers = getOffers()
  const pg = block('page.offers', {})
  const cb = pg.banner || {}
  const hero = pg.hero || {}

  return (
    <>
      <PageBanner
        title={cb.title || 'عروضنا المميزة'}
        subtitle={cb.subtitle || 'وفّر أكثر على تشكيلة مختارة من حلوياتنا الفاخرة'}
        crumbs={[{ label: 'العروض' }]}
        image={cb.image_url || bannerImg}
        visible={cb.visible}
      />

      <div className="container page offers-page">
        <div className="offers-hero" style={{ backgroundImage: `url(${hero.image_url || promoOffers})` }}>
          <div className="offers-hero-shade" />
          <div className="offers-hero-content">
            <span className="offers-tag">{hero.tag || 'خصومات تصل حتى 25%'}</span>
            <h2>{hero.title || 'عروض لا تُفوّت على ألذّ الحلويات'}</h2>
            <p>{hero.subtitle || 'اطلب الآن واستمتع بأفضل الأسعار على تشكيلة مختارة من المنتجات الفاخرة.'}</p>
            <Link to="/products" className="btn-gold">
              تصفّح كل المنتجات
              <ChevronLeft size={15} />
            </Link>
          </div>
        </div>

        <h2 className="inner-title center offers-title">المنتجات المخفّضة</h2>

        {offers.length > 0 ? (
          <div className="shop-grid">
            {offers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>لا توجد عروض حالياً</h2>
            <p>تابعنا لتصلك أحدث العروض والخصومات.</p>
            <Link to="/products" className="btn-gold">تصفّح المنتجات</Link>
          </div>
        )}
      </div>
    </>
  )
}
