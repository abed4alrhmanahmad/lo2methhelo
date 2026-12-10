import PageBanner from '../components/PageBanner'
import ProseBlocks from '../components/ProseBlocks'
import { useContent } from '../context/ContentContext'

const fallback = {
  banner: { title: 'سياسة الخصوصية', subtitle: 'كيف نحمي بياناتك' },
  note: 'هذه الصفحة نموذج قابل للتحديث. يُرجى مراجعة المحتوى مع جهة مختصة واستبداله بسياسة الخصوصية الفعلية قبل النشر.',
  blocks: [
    { type: 'h2', text: 'مقدمة' },
    { type: 'p', text: 'نحن في «لقمة حلو» نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. توضّح هذه السياسة كيفية جمع واستخدام المعلومات التي تشاركها معنا عند استخدام موقعنا.' },
    { type: 'h2', text: 'المعلومات التي نجمعها' },
    { type: 'ul', items: ['معلومات الطلب مثل الاسم ورقم الهاتف وعنوان التوصيل.', 'معلومات التواصل التي تقدّمها عبر نماذج الموقع.', 'بيانات الاستخدام التقنية لتحسين تجربة التصفّح.'] },
    { type: 'h2', text: 'كيف نستخدم معلوماتك' },
    { type: 'ul', items: ['لتجهيز طلباتك وتوصيلها وإتمام عملية الشراء.', 'للتواصل معك بخصوص الطلبات أو الاستفسارات.', 'لتحسين منتجاتنا وخدماتنا وتجربة المستخدم.'] },
    { type: 'h2', text: 'حماية البيانات' },
    { type: 'p', text: 'نتخذ إجراءات مناسبة للحفاظ على أمان معلوماتك وعدم مشاركتها مع أطراف خارجية إلا بالقدر اللازم لإتمام الخدمة أو عند الإلزام القانوني.' },
    { type: 'h2', text: 'حقوقك' },
    { type: 'p', text: 'يحق لك الاستفسار عن بياناتك أو طلب تعديلها أو حذفها. للتواصل بشأن الخصوصية، يرجى مراسلتنا عبر صفحة «تواصل معنا».' },
    { type: 'h2', text: 'التحديثات' },
    { type: 'p', text: 'قد نقوم بتحديث هذه السياسة من وقت لآخر، وسيتم نشر أي تغييرات على هذه الصفحة.' },
  ],
}

export default function PrivacyPolicy() {
  const { block } = useContent()
  const c = block('page.privacy', fallback)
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
