import { useState } from 'react'
import { Link } from 'react-router-dom'
import './FAQ.css'
import PageBanner from '../components/PageBanner'
import { useContent } from '../context/ContentContext'
import bannerImg from '../assets/images/cat-oriental.jpg'
import { PlusIcon, MinusIcon } from '../components/Icons'

export default function FAQ() {
  const { faqs, block } = useContent()
  const cb = block('page.faq', {}).banner || {}
  const [open, setOpen] = useState(0)

  return (
    <>
      <PageBanner
        title={cb.title || 'الأسئلة الشائعة'}
        subtitle={cb.subtitle || 'كل ما تريد معرفته عن منتجاتنا وخدماتنا'}
        crumbs={[{ label: cb.title || 'الأسئلة الشائعة' }]}
        image={cb.image_url || bannerImg}
        visible={cb.visible}
      />

      <div className="container page page-narrow faq-page">
        <div className="faq-list">
          {faqs.map((item, i) => {
            const isOpen = open === i
            return (
              <div className={`faq-item${isOpen ? ' open' : ''}`} key={i}>
                <button
                  className="faq-question"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon">{isOpen ? <MinusIcon /> : <PlusIcon />}</span>
                </button>
                <div className="faq-answer" style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}>
                  <div className="faq-answer-inner"><p>{item.a}</p></div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="faq-cta">
          <h3>لم تجد إجابتك؟</h3>
          <p>فريقنا جاهز لمساعدتك في أي استفسار.</p>
          <Link to="/contact" className="btn-gold">تواصل معنا</Link>
        </div>
      </div>
    </>
  )
}
