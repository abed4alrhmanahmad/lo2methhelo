import { useState } from 'react'
import './Newsletter.css'
import { EnvelopeIcon, InstagramIcon, FacebookIcon, TiktokIcon, YoutubeIcon } from './Icons'
import { api } from '../api/client'
import { useContent } from '../context/ContentContext'

const socialIcon = { instagram: InstagramIcon, facebook: FacebookIcon, tiktok: TiktokIcon, youtube: YoutubeIcon }
const fallbackSocials = [
  { key: 'instagram', label: 'إنستغرام', href: '#' },
  { key: 'facebook', label: 'فيسبوك', href: '#' },
  { key: 'tiktok', label: 'تيك توك', href: '#' },
  { key: 'youtube', label: 'يوتيوب', href: '#' }
]

export default function Newsletter() {
  const { section, site } = useContent()
  const s = section('newsletter')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | done | error

  if (s.is_visible === false) return null
  const socials = site.socials && site.socials.length ? site.socials : fallbackSocials

  const submit = async (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error')
      return
    }
    setStatus('loading')
    try {
      await api.post('/newsletter', { email: email.trim() })
      setStatus('done')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="newsletter" id="newsletter">
      <div className="container newsletter-inner">
        <div className="nl-intro">
          <span className="nl-envelope"><EnvelopeIcon size={28} /></span>
          <div className="nl-text">
            <h3>{s.title || 'اشترك في نشرتنا البريدية'}</h3>
            <p>{status === 'done' ? 'تم اشتراكك بنجاح، شكراً لك!' : (s.subtitle || 'ليصلك كل جديد من الحلويات والعروض')}</p>
          </div>
        </div>

        <form className="nl-form" onSubmit={submit}>
          <input
            type="email"
            placeholder="ادخل بريدك الإلكتروني"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (status !== 'idle') setStatus('idle') }}
            aria-label="البريد الإلكتروني"
          />
          <button type="submit" className="btn-gold nl-submit" disabled={status === 'loading'}>
            {status === 'loading' ? '...' : status === 'done' ? 'تم' : 'اشترك'}
          </button>
        </form>

        <div className="nl-social">
          {socials.map((soc) => {
            const Icon = socialIcon[soc.key] || InstagramIcon
            return (
              <a key={soc.key} href={soc.href} className="nl-social-btn" aria-label={soc.label}>
                <Icon />
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
