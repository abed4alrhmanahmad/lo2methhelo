import { Link } from 'react-router-dom'
import './PromoBanners.css'
import promoOffers from '../assets/images/promo-offers.jpg'
import promoGift from '../assets/images/promo-gift.jpg'
import { ChevronLeft } from './Icons'

const banners = [
  {
    id: 'offers',
    title: 'عروض خاصة',
    subtitle: 'على تشكيلة مختارة',
    cta: 'تسوق الآن',
    to: '/offers',
    image: promoOffers
  },
  {
    id: 'gifts',
    title: 'هدايا مميزة',
    subtitle: 'لكل المناسبات',
    cta: 'اكتشف المزيد',
    to: '/products',
    image: promoGift
  }
]

export default function PromoBanners() {
  return (
    <section className="section promo-section" id="offers">
      <div className="container promo-grid">
        {banners.map((b) => (
          <Link key={b.id} to={b.to} className="promo-banner">
            <div className="promo-img" style={{ backgroundImage: `url(${b.image})` }} />
            <div className="promo-shade" />
            <div className="promo-content">
              <h3 className="promo-title">{b.title}</h3>
              <p className="promo-subtitle">{b.subtitle}</p>
              <span className="btn-gold promo-cta">
                {b.cta}
                <ChevronLeft size={15} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
