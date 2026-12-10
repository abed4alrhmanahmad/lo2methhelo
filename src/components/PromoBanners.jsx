import { Link } from 'react-router-dom'
import './PromoBanners.css'
import promoOffers from '../assets/images/promo-offers.jpg'
import promoGift from '../assets/images/promo-gift.jpg'
import { ChevronLeft } from './Icons'
import { useContent } from '../context/ContentContext'

// Static fallback mirrors the original hard-coded banners (used only if none in DB).
const fallbackBanners = [
  { id: 'offers', heading: 'عروض خاصة', subtitle: 'على تشكيلة مختارة', button_text: 'تسوق الآن', button_link: '/offers', image_url: promoOffers },
  { id: 'gifts', heading: 'هدايا مميزة', subtitle: 'لكل المناسبات', button_text: 'اكتشف المزيد', button_link: '/products', image_url: promoGift }
]

export default function PromoBanners() {
  const { banners, section } = useContent()
  if (section('banners').is_visible === false) return null

  const list = banners && banners.length ? banners : fallbackBanners
  if (!list.length) return null

  return (
    <section className="section promo-section" id="offers">
      <div className="container promo-grid">
        {list.map((b) => (
          <Link key={b.id} to={b.button_link || '/'} className="promo-banner">
            <div className="promo-img" style={{ backgroundImage: `url(${b.image_url})` }} />
            <div className="promo-shade" />
            <div className="promo-content">
              <h3 className="promo-title">{b.heading}</h3>
              <p className="promo-subtitle">{b.subtitle}</p>
              <span className="btn-gold promo-cta">
                {b.button_text}
                <ChevronLeft size={15} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
