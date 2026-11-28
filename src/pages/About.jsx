import { Link } from 'react-router-dom'
import './About.css'
import PageBanner from '../components/PageBanner'
import aboutImg from '../assets/images/hero.jpg'
import storyImg from '../assets/images/cat-oriental.jpg'
import bannerImg from '../assets/images/prod-barazek.jpg'
import { LeafIcon, TruckIcon, GiftIcon, StarIcon, ChevronLeft } from '../components/Icons'

const features = [
  { Icon: LeafIcon, title: 'مكوّنات طازجة', text: 'نختار أجود المكوّنات الطبيعية ونحضّر حلوياتنا طازجة يومياً دون مواد حافظة.' },
  { Icon: StarIcon, title: 'جودة فاخرة', text: 'وصفات أصيلة بأيادٍ خبيرة تمنحك مذاقاً عربياً لا يُقاوم في كل قطعة.' },
  { Icon: GiftIcon, title: 'تغليف أنيق', text: 'تغليف راقٍ يليق بالهدايا والمناسبات الخاصة بلمسة فخامة مميزة.' },
  { Icon: TruckIcon, title: 'توصيل موثوق', text: 'نوصل طلباتك بعناية وسرعة لتصلك بأفضل حالة وأشهى طعم.' }
]

const stats = [
  { num: '+15', label: 'سنة خبرة' },
  { num: '+50', label: 'صنف حلويات' },
  { num: '+10K', label: 'عميل سعيد' },
  { num: '100%', label: 'مكوّنات طبيعية' }
]

export default function About() {
  return (
    <>
      <PageBanner
        title="قصتنا"
        subtitle="قصة شغف بالحلويات العربية الأصيلة منذ البداية"
        crumbs={[{ label: 'من نحن' }]}
        image={bannerImg}
      />

      <div className="container page about-page">
        <div className="about-intro">
          <div className="about-intro-img">
            <img src={aboutImg} alt="حلويات لقمة حلو" />
          </div>
          <div className="about-intro-text">
            <span className="eyebrow">لقمة حلو</span>
            <h2>نصنع الحلاوة بشغف منذ سنوات</h2>
            <p>
              في «لقمة حلو» نؤمن أن الحلويات ليست مجرد طعام، بل لحظات فرح تُشارك مع الأحبّة. نقدّم
              تشكيلة واسعة من الحلويات العربية الفاخرة — من البقلاوة والكنافة إلى المعمول والتورتة —
              محضّرة بوصفات أصيلة ومكوّنات مختارة بعناية.
            </p>
            <p>
              رسالتنا أن نقدّم لكم مذاقاً أصيلاً بجودة عالية وخدمة مميزة، لنكون الخيار الأول لكل
              مناسباتكم السعيدة.
            </p>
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

        <h2 className="inner-title center about-why">لماذا لقمة حلو؟</h2>
        <div className="feature-grid">
          {features.map((f) => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon"><f.Icon size={26} /></div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>

        <div className="about-story">
          <div className="about-story-text">
            <span className="eyebrow">قصتنا</span>
            <h2>من المطبخ إلى قلوبكم</h2>
            <p>
              بدأت رحلتنا من حبّ الحلويات الشرقية ورغبة في الحفاظ على الوصفات التراثية وتقديمها
              بأسلوب عصري وفخم. اليوم، نفخر بأن نكون جزءاً من أحلى لحظاتكم، من ضيافة الأصدقاء إلى
              احتفالات الأعياد والمناسبات.
            </p>
            <p>
              نحرص على كل تفصيل — من اختيار الفستق الحلبي والتمر الفاخر إلى لحظة التغليف — لنضمن
              تجربة لا تُنسى في كل طلب.
            </p>
          </div>
          <div className="about-story-img">
            <img src={storyImg} alt="قصتنا" />
          </div>
        </div>
      </div>
    </>
  )
}
