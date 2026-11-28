import { useState } from 'react'
import './Newsletter.css'
import { EnvelopeIcon, InstagramIcon, FacebookIcon, TiktokIcon, YoutubeIcon } from './Icons'

const socials = [
  { label: 'إنستغرام', Icon: InstagramIcon, href: '#' },
  { label: 'فيسبوك', Icon: FacebookIcon, href: '#' },
  { label: 'تيك توك', Icon: TiktokIcon, href: '#' },
  { label: 'يوتيوب', Icon: YoutubeIcon, href: '#' }
]

export default function Newsletter() {
  const [email, setEmail] = useState('')

  return (
    <section className="newsletter" id="newsletter">
      <div className="container newsletter-inner">
        <div className="nl-intro">
          <span className="nl-envelope"><EnvelopeIcon size={28} /></span>
          <div className="nl-text">
            <h3>اشترك في نشرتنا البريدية</h3>
            <p>ليصلك كل جديد من الحلويات والعروض</p>
          </div>
        </div>

        <form className="nl-form" onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            placeholder="ادخل بريدك الإلكتروني"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="البريد الإلكتروني"
          />
          <button type="submit" className="btn-gold nl-submit">اشترك</button>
        </form>

        <div className="nl-social">
          {socials.map(({ label, Icon, href }) => (
            <a key={label} href={href} className="nl-social-btn" aria-label={label}>
              <Icon />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
