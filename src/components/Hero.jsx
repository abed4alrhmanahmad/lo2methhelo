import './Hero.css'
import { Flourish, ChevronLeft } from './Icons'
import { useContent } from '../context/ContentContext'
import heroFallback from '../assets/images/hero.jpg'

export default function Hero() {
  const { block } = useContent()
  const h = block('home.hero', {})
  if (h.is_visible === false) return null

  const image = h.image_url || heroFallback
  const line1 = h.title_line1 ?? 'حلويات عربية فاخرة'
  const line2 = h.title_line2 ?? 'بمذاق لا يُقاوم'
  const ctaText = h.cta_text ?? 'تسوق الآن'
  const ctaLink = h.cta_link ?? '#products'

  return (
    <section className="hero" id="home">
      <div className="hero-bg" style={{ backgroundImage: `url(${image})` }} role="img" aria-label={h.alt || line1} />
      <div className="hero-overlay" />

      <div className="container hero-content">
        <div className="hero-flourish"><Flourish /></div>
        <h1 className="hero-title">
          {line1}
          {line2 && <span className="hero-title-accent">{line2}</span>}
        </h1>
        <a href={ctaLink} className="btn-outline hero-cta">
          {ctaText}
          <ChevronLeft size={18} />
        </a>
      </div>

      <div className="hero-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0,64 C240,120 420,96 720,64 C1020,32 1200,8 1440,56 L1440,120 L0,120 Z" fill="var(--cream-bg)" />
        </svg>
      </div>
    </section>
  )
}
