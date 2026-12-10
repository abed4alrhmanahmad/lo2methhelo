import PageBanner from '../components/PageBanner'
import ProseBlocks from '../components/ProseBlocks'
import { useContent } from '../context/ContentContext'

const fallback = {
  banner: { title: 'الشحن والإرجاع', subtitle: 'سياسة التوصيل والاستبدال', image_url: '/images/promo-gift.jpg' },
  note: 'هذه السياسة نموذج قابل للتحديث. يُرجى استبدال المحتوى بسياسة الشحن والإرجاع الفعلية الخاصة بالمتجر.',
  blocks: [
    { type: 'h2', text: 'التوصيل' },
    { type: 'p', text: 'نحرص على تجهيز جميع الطلبات طازجة وتوصيلها بعناية لتصلك بأفضل حالة. يتم التوصيل عادةً خلال يوم إلى يومين عمل حسب المنطقة ونوع المنتج.' },
    { type: 'ul', items: ['تُحتسب رسوم التوصيل حسب الموقع والمسافة.', 'قد تختلف أوقات التوصيل في أيام المناسبات والأعياد بسبب كثرة الطلبات.', 'يرجى التأكد من صحة معلومات العنوان ورقم الهاتف عند الطلب.'] },
    { type: 'h2', text: 'مناطق التوصيل' },
    { type: 'p', text: 'نوفّر التوصيل داخل المدينة والمناطق المجاورة. للتأكد من شمول منطقتك بخدمة التوصيل، يرجى التواصل معنا قبل إتمام الطلب. (قائمة المناطق قابلة للتحديث.)' },
    { type: 'h2', text: 'الاستبدال والإرجاع' },
    { type: 'p', text: 'نظراً لطبيعة منتجاتنا الغذائية الطازجة، لا يمكن إرجاع المنتجات بعد استلامها إلا في الحالات التالية:' },
    { type: 'ul', items: ['وصول منتج تالف أو غير مطابق للطلب.', 'وجود خطأ في تجهيز الطلب من جانبنا.'] },
    { type: 'p', text: 'في هذه الحالات، يرجى التواصل معنا خلال مدة قصيرة من الاستلام مع إرفاق صورة للمنتج، وسنعمل على حلّ المشكلة بأسرع وقت عبر الاستبدال أو التعويض المناسب.' },
    { type: 'h2', text: 'إلغاء الطلب' },
    { type: 'p', text: 'يمكن إلغاء الطلب قبل بدء تجهيزه. بعد بدء التحضير قد لا يكون الإلغاء ممكناً نظراً لطبيعة المنتجات الطازجة. (تفاصيل سياسة الإلغاء قابلة للتحديث.)' },
  ],
}

export default function ShippingReturns() {
  const { block } = useContent()
  const c = block('page.shipping', fallback)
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
