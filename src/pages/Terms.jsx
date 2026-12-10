import PageBanner from '../components/PageBanner'
import ProseBlocks from '../components/ProseBlocks'
import { useContent } from '../context/ContentContext'

const fallback = {
  banner: { title: 'الشروط والأحكام', subtitle: 'شروط استخدام الموقع والخدمات' },
  note: 'هذه الصفحة نموذج قابل للتحديث. يُرجى مراجعة الشروط مع جهة مختصة واستبدالها بالشروط والأحكام الفعلية قبل النشر.',
  blocks: [
    { type: 'h2', text: 'قبول الشروط' },
    { type: 'p', text: 'باستخدامك لموقع «لقمة حلو» وإجراء الطلبات من خلاله، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق عليها، يُرجى عدم استخدام الموقع.' },
    { type: 'h2', text: 'المنتجات والأسعار' },
    { type: 'ul', items: ['نحرص على عرض منتجاتنا وأسعارها بدقة، وقد تخضع للتغيير دون إشعار مسبق.', 'الصور لأغراض العرض وقد تختلف قليلاً عن المنتج الفعلي.', 'تتوفر المنتجات حسب المخزون وقد يتعذّر توفير بعض الأصناف أحياناً.'] },
    { type: 'h2', text: 'الطلبات والدفع' },
    { type: 'p', text: 'عند إتمام الطلب، نقوم بمراجعته وتأكيده قبل التجهيز. نحتفظ بالحق في رفض أو إلغاء أي طلب في حالات استثنائية مع إشعار العميل.' },
    { type: 'h2', text: 'التوصيل' },
    { type: 'p', text: 'نلتزم ببذل أفضل جهد لتوصيل الطلبات في الأوقات المحددة، مع مراعاة أن أوقات التوصيل تقديرية وقد تتأثر بعوامل خارجة عن إرادتنا.' },
    { type: 'h2', text: 'الملكية الفكرية' },
    { type: 'p', text: 'جميع محتويات الموقع من نصوص وصور وشعارات مملوكة لـ«لقمة حلو» ولا يجوز استخدامها دون إذن مسبق.' },
    { type: 'h2', text: 'تعديل الشروط' },
    { type: 'p', text: 'نحتفظ بالحق في تعديل هذه الشروط في أي وقت، ويُعدّ استمرارك في استخدام الموقع موافقةً على الشروط المحدّثة.' },
  ],
}

export default function Terms() {
  const { block } = useContent()
  const c = block('page.terms', fallback)
  const banner = c.banner || fallback.banner
  return (
    <>
      <PageBanner title={banner.title} subtitle={banner.subtitle} crumbs={[{ label: banner.title }]} image={banner.image_url} visible={banner.visible} />
      <div className="container page page-narrow">
        {c.note && <div className="placeholder-note">{c.note}</div>}
        <ProseBlocks blocks={c.blocks || fallback.blocks} />
      </div>
    </>
  )
}
