import './Hero.css'
import heroImg from '../assets/images/hero.jpg'
import logo from '../assets/images/logo.png'
import { Flourish, ChevronLeft } from './Icons'

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-bg" style={{ backgroundImage: `url(${heroImg})` }} />
      <div className="hero-overlay" />
      <img src={logo} alt="" className="hero-watermark" aria-hidden="true" />

      <div className="container hero-content">
        <div className="hero-flourish"><Flourish /></div>
        <h1 className="hero-title">
          حلويات عربية فاخرة
          <span className="hero-title-accent">بمذاق لا يُقاوم</span>
        </h1>
        <a href="#products" className="btn-outline hero-cta">
          تسوق الآن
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
