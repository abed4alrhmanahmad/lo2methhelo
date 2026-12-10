import { Link } from 'react-router-dom'
import './PageBanner.css'
import { Flourish, ChevronLeft } from './Icons'

export default function PageBanner({ title, subtitle, crumbs = [], image, visible = true }) {
  // Admin can hide a page's hero from the CMS (banner.visible === false).
  if (visible === false) return null
  return (
    <section className={`page-banner${image ? ' has-image' : ''}`}>
      {image && <div className="page-banner-bg" style={{ backgroundImage: `url(${image})` }} />}
      <div className="page-banner-ornament" aria-hidden="true" />
      <div className="container page-banner-inner">
        <span className="page-banner-flourish"><Flourish width={150} /></span>
        <h1 className="page-banner-title">{title}</h1>
        {subtitle && <p className="page-banner-sub">{subtitle}</p>}
        <nav className="breadcrumbs" aria-label="مسار التنقل">
          <Link to="/">الرئيسية</Link>
          {crumbs.map((c, i) => (
            <span className="crumb" key={i}>
              <ChevronLeft size={13} />
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span className="current">{c.label}</span>}
            </span>
          ))}
        </nav>
      </div>
    </section>
  )
}
