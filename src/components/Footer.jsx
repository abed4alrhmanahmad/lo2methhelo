import { Link } from 'react-router-dom'
import './Footer.css'
import logo from '../assets/images/logo.png'
import { useContent } from '../context/ContentContext'
import { whatsappUrl } from '../utils/whatsapp'
import {
  Mandala, InstagramIcon, FacebookIcon, TiktokIcon, YoutubeIcon,
  PhoneIcon, WhatsappIcon, EnvelopeIcon
} from './Icons'

const socialIcon = { instagram: InstagramIcon, facebook: FacebookIcon, tiktok: TiktokIcon, youtube: YoutubeIcon }

const shopLinks = [
  { label: 'المنتجات', to: '/products' },
  { label: 'العروض', to: '/offers' },
  { label: 'من نحن', to: '/about' },
  { label: 'تواصل معنا', to: '/contact' }
]
const serviceLinks = [
  { label: 'الأسئلة الشائعة', to: '/faq' },
  { label: 'الشحن والإرجاع', to: '/shipping-returns' },
  { label: 'سياسة الخصوصية', to: '/privacy-policy' },
  { label: 'الشروط والأحكام', to: '/terms' }
]
const bottomLinks = [
  { label: 'سياسة الخصوصية', to: '/privacy-policy' },
  { label: 'الشروط والأحكام', to: '/terms' },
  { label: 'تواصل معنا', to: '/contact' }
]

export default function Footer() {
  const { site } = useContent()
  const logoSrc = site.logoUrl || logo
  const about = site.footerAbout || `${site.tagline}. نقدّم أجود الحلويات العربية المحضّرة طازجة يومياً بأيادٍ خبيرة.`
  return (
    <footer className="site-footer">
      <span className="footer-mandala right" aria-hidden="true"><Mandala size={160} /></span>
      <span className="footer-mandala left" aria-hidden="true"><Mandala size={160} /></span>

      <div className="container footer-top">
        <div className="footer-col footer-brand">
          <img src={logoSrc} alt="لقمة حلو" className="footer-logo" />
          <p className="footer-about">{about}</p>
          <div className="footer-social">
            {site.socials.map((s) => {
              const Icon = socialIcon[s.key]
              return (
                <a key={s.key} href={s.href} className="footer-social-btn" aria-label={s.label}>
                  <Icon size={17} />
                </a>
              )
            })}
          </div>
        </div>

        <div className="footer-col">
          <h4>روابط سريعة</h4>
          <ul>
            {shopLinks.map((l) => (
              <li key={l.to}><Link to={l.to}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>خدمة العملاء</h4>
          <ul>
            {serviceLinks.map((l) => (
              <li key={l.to}><Link to={l.to}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>تواصل معنا</h4>
          <ul className="footer-contact">
            <li><a href={`tel:${site.phoneLink}`}><PhoneIcon size={17} /><span>{site.phoneDisplay}</span></a></li>
            <li>
              <a href={whatsappUrl(site.whatsapp) || '#'} target="_blank" rel="noreferrer">
                <WhatsappIcon size={17} /><span>واتساب</span>
              </a>
            </li>
            <li><a href={`mailto:${site.email}`}><EnvelopeIcon size={17} /><span>{site.email}</span></a></li>
          </ul>
        </div>
      </div>

      <div className="container footer-inner">
        <p className="footer-copy">© جميع الحقوق محفوظة - حلويات عربية فاخرة</p>
        <ul className="footer-links">
          {bottomLinks.map((l, i) => (
            <li key={l.to}>
              <Link to={l.to}>{l.label}</Link>
              {i < bottomLinks.length - 1 && <span className="sep">|</span>}
            </li>
          ))}
        </ul>
      </div>

      <div className="footer-credit">
        <div className="container">
          <span className="footer-credit-line">Designed &amp; Developed by Abed Alrhman Ahmad</span>
          <span className="footer-credit-line">
            Contact: <a href="tel:+96181121965" dir="ltr">+961 81 121 965</a>
          </span>
        </div>
      </div>
    </footer>
  )
}
