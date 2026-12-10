import { useState } from 'react'
import './Contact.css'
import PageBanner from '../components/PageBanner'
import { useContent } from '../context/ContentContext'
import { whatsappUrl } from '../utils/whatsapp'
import { api } from '../api/client'
import bannerImg from '../assets/images/prod-basbousa.jpg'
import {
  PhoneIcon, WhatsappIcon, EnvelopeIcon, MapPinIcon, ClockIcon, CheckCircle,
  InstagramIcon, FacebookIcon, TiktokIcon, YoutubeIcon
} from '../components/Icons'

const socialIcon = { instagram: InstagramIcon, facebook: FacebookIcon, tiktok: TiktokIcon, youtube: YoutubeIcon }

export default function Contact() {
  const { site, block } = useContent()
  const cb = block('page.contact', {}).banner || {}
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const err = {}
    if (!form.name.trim()) err.name = 'الاسم مطلوب'
    if (!form.email.trim()) err.email = 'البريد الإلكتروني مطلوب'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err.email = 'بريد إلكتروني غير صالح'
    if (!form.message.trim()) err.message = 'الرسالة مطلوبة'
    setErrors(err)
    if (Object.keys(err).length > 0) return

    setSubmitting(true)
    setSubmitError('')
    try {
      await api.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      })
      setSent(true)
      setForm({ name: '', email: '', message: '' })
    } catch (ex) {
      setSubmitError(ex.message || 'تعذّر إرسال الرسالة، حاول مرة أخرى.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageBanner
        title={cb.title || 'تواصل معنا'}
        subtitle={cb.subtitle || 'يسعدنا تواصلك معنا في أي وقت، نحن هنا لمساعدتك'}
        crumbs={[{ label: cb.title || 'تواصل معنا' }]}
        image={cb.image_url || bannerImg}
        visible={cb.visible}
      />

      <div className="container page contact-page">
        <div className="contact-grid">
          <div className="contact-info">
            <h2 className="inner-title">معلومات التواصل</h2>

            <a className="contact-card" href={`tel:${site.phoneLink}`}>
              <span className="contact-ic"><PhoneIcon size={22} /></span>
              <div><strong>الهاتف</strong><span>{site.phoneDisplay}</span></div>
            </a>
            <a className="contact-card" href={whatsappUrl(site.whatsapp) || '#'} target="_blank" rel="noreferrer">
              <span className="contact-ic"><WhatsappIcon size={22} /></span>
              <div><strong>واتساب</strong><span>تواصل مباشر عبر واتساب</span></div>
            </a>
            <a className="contact-card" href={`mailto:${site.email}`}>
              <span className="contact-ic"><EnvelopeIcon size={22} /></span>
              <div><strong>البريد الإلكتروني</strong><span>{site.email}</span></div>
            </a>
            <div className="contact-card">
              <span className="contact-ic"><MapPinIcon size={22} /></span>
              <div><strong>العنوان</strong><span className="placeholder-inline">{site.addressDisplay}</span></div>
            </div>
            <div className="contact-card">
              <span className="contact-ic"><ClockIcon size={22} /></span>
              <div><strong>ساعات العمل</strong><span>{site.hours}</span></div>
            </div>

            <div className="contact-socials">
              {site.socials.map((s) => {
                const Icon = socialIcon[s.key]
                return (
                  <a key={s.key} href={s.href} className="contact-social" aria-label={s.label}>
                    <Icon size={18} />
                  </a>
                )
              })}
            </div>
          </div>

          <div className="contact-form-wrap info-card">
            <h2 className="inner-title">أرسل لنا رسالة</h2>
            {sent ? (
              <div className="contact-success">
                <div className="success-icon"><CheckCircle size={54} /></div>
                <h3>تم إرسال رسالتك!</h3>
                <p>شكراً لتواصلك معنا، سنردّ عليك في أقرب وقت ممكن.</p>
                <button className="btn-gold" onClick={() => setSent(false)}>إرسال رسالة أخرى</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className={`field${errors.name ? ' invalid' : ''}`}>
                  <label>الاسم <span className="req">*</span></label>
                  <input value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="اسمك الكامل" />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </div>
                <div className={`field${errors.email ? ' invalid' : ''}`}>
                  <label>البريد الإلكتروني <span className="req">*</span></label>
                  <input value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="example@email.com" inputMode="email" />
                  {errors.email && <span className="error-text">{errors.email}</span>}
                </div>
                <div className={`field${errors.message ? ' invalid' : ''}`}>
                  <label>الرسالة <span className="req">*</span></label>
                  <textarea value={form.message} onChange={(e) => setField('message', e.target.value)} placeholder="اكتب رسالتك هنا..." />
                  {errors.message && <span className="error-text">{errors.message}</span>}
                </div>
                {submitError && <span className="error-text" role="alert">{submitError}</span>}
                <button type="submit" className="btn-gold btn-block" disabled={submitting}>
                  {submitting ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
