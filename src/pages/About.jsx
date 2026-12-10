import { Link } from 'react-router-dom'
import './About.css'
import PageBanner from '../components/PageBanner'
import { useContent } from '../context/ContentContext'
import { LeafIcon, TruckIcon, GiftIcon, StarIcon, ChevronLeft } from '../components/Icons'

const featureIcon = { leaf: LeafIcon, star: StarIcon, gift: GiftIcon, truck: TruckIcon }

const fallback = {
  banner: { title: 'قصتنا', subtitle: 'قصة شغف بالحلويات العربية الأصيلة منذ البداية', image_url: '/images/prod-barazek.jpg' },
  intro: {
    eyebrow: 'لقمة حلو',
    title: 'نصنع الحلاوة بشغف منذ سنوات',
    image_url: '/images/hero.jpg',
    paragraphs: [
      'في «لقمة حلو» نؤمن أن الحلويات ليست مجرد طعام، بل لحظات فرح تُشارك مع الأحبّة. نقدّم تشكيلة واسعة من الحلويات العربية الفاخرة — من البقلاوة والكنافة إلى المعمول والتورتة — محضّرة بوصفات أصيلة ومكوّنات مختارة بعناية.',
      'رسالتنا أن نقدّم لكم مذاقاً أصيلاً بجودة عالية وخدمة مميزة، لنكون الخيار الأول لكل مناسباتكم السعيدة.',
    ],
  },
  stats: [
    { num: '+15', label: 'سنة خبرة' },
    { num: '+50', label: 'صنف حلويات' },
    { num: '+10K', label: 'عميل سعيد' },
    { num: '100%', label: 'مكوّنات طبيعية' },
  ],
  features_title: 'لماذا لقمة حلو؟',
  features: [
    { icon: 'leaf', title: 'مكوّنات طازجة', text: 'نختار أجود المكوّنات الطبيعية ونحضّر حلوياتنا طازجة يومياً دون مواد حافظة.' },
    { icon: 'star', title: 'جودة فاخرة', text: 'وصفات أصيلة بأيادٍ خبيرة تمنحك مذاقاً عربياً لا يُقاوم في كل قطعة.' },
    { icon: 'gift', title: 'تغليف أنيق', text: 'تغليف راقٍ يليق بالهدايا والمناسبات الخاصة بلمسة فخامة مميزة.' },
    { icon: 'truck', title: 'توصيل موثوق', text: 'نوصل طلباتك بعناية وسرعة لتصلك بأفضل حالة وأشهى طعم.' },
  ],
  story: {
    eyebrow: 'قصتنا',
    title: 'من المطبخ إلى قلوبكم',
    image_url: '/images/cat-oriental.jpg',
    paragraphs: [
      'بدأت رحلتنا من حبّ الحلويات الشرقية ورغبة في الحفاظ على الوصفات التراثية وتقديمها بأسلوب عصري وفخم. اليوم، نفخر بأن نكون جزءاً من أحلى لحظاتكم، من ضيافة الأصدقاء إلى احتفالات الأعياد والمناسبات.',
      'نحرص على كل تفصيل — من اختيار الفستق الحلبي والتمر الفاخر إلى لحظة التغليف — لنضمن تجربة لا تُنسى في كل طلب.',
    ],
  },
}

export default function About() {
  const { block } = useContent()
  const c = block('page.about', fallback)
  const banner = c.banner || fallback.banner
  const intro = c.intro || fallback.intro
  const stats = c.stats || fallback.stats
  const features = c.features || fallback.features
  const story = c.story || fallback.story

  return (
    <>
      <PageBanner
        title={banner.title}
        subtitle={banner.subtitle}
        crumbs={[{ label: 'من نحن' }]}
        image={banner.image_url}
        visible={banner.visible}
      />

      <div className="container page about-page">
        <div className="about-intro">
          <div className="about-intro-img">
            <img src={intro.image_url} alt={intro.title} />
          </div>
          <div className="about-intro-text">
            <span className="eyebrow">{intro.eyebrow}</span>
            <h2>{intro.title}</h2>
            {(intro.paragraphs || []).map((p, i) => <p key={i}>{p}</p>)}
            <Link to="/products" className="btn-gold">تصفّح منتجاتنا <ChevronLeft size={15} /></Link>
          </div>
        </div>

        <div className="about-stats">
          {stats.map((s) => (
            <div className="stat" key={s.label}>
              <span className="stat-num">{s.num}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        <h2 className="inner-title center about-why">{c.features_title || fallback.features_title}</h2>
        <div className="feature-grid">
          {features.map((f) => {
            const Icon = featureIcon[f.icon] || LeafIcon
            return (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon"><Icon size={26} /></div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            )
          })}
        </div>

        <div className="about-story">
          <div className="about-story-text">
            <span className="eyebrow">{story.eyebrow}</span>
            <h2>{story.title}</h2>
            {(story.paragraphs || []).map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="about-story-img">
            <img src={story.image_url} alt={story.title} />
          </div>
        </div>
      </div>
    </>
  )
}
