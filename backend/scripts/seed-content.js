// Seeds the CMS layer (media library, promo banners, content blocks, logo/footer)
// with the EXACT content currently hard-coded in the frontend, so the public site
// renders identically from the database. Idempotent: existing rows are left as-is.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from '../src/db/pool.js'
import { Media, Banners, Blocks } from '../src/repositories/content-cms.repo.js'
import { imageSize } from '../src/utils/imageSize.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS = path.resolve(__dirname, '../uploads')

async function registerExistingImages() {
  const files = fs.readdirSync(UPLOADS).filter((f) => /\.(jpg|jpeg|png|webp|gif)$/i.test(f))
  for (const f of files) {
    const full = path.join(UPLOADS, f)
    const dim = imageSize(full) || {}
    const { size } = fs.statSync(full)
    await Media.record({
      url: `/images/${f}`,
      filename: f,
      original_name: f,
      mime: f.endsWith('.png') ? 'image/png' : f.endsWith('.webp') ? 'image/webp' : f.endsWith('.gif') ? 'image/gif' : 'image/jpeg',
      size_bytes: size,
      width: dim.width ?? null,
      height: dim.height ?? null,
    })
  }
  console.log(`[seed-content] registered ${files.length} images in media library`)
}

const banners = [
  { heading: 'عروض خاصة', subtitle: 'على تشكيلة مختارة', button_text: 'تسوق الآن', button_link: '/offers', image_url: '/images/promo-offers.jpg', sort_order: 1 },
  { heading: 'هدايا مميزة', subtitle: 'لكل المناسبات', button_text: 'اكتشف المزيد', button_link: '/products', image_url: '/images/promo-gift.jpg', sort_order: 2 },
]

const blocks = {
  'home.hero': {
    is_visible: true,
    image_url: '/images/hero.jpg',
    alt: 'حلويات لقمة حلو',
    title_line1: 'حلويات عربية فاخرة',
    title_line2: 'بمذاق لا يُقاوم',
    cta_text: 'تسوق الآن',
    cta_link: '#products',
  },
  'home.sections': {
    categories: { is_visible: true },
    latest: { is_visible: true, title: 'أحدث المنتجات' },
    banners: { is_visible: true },
    newsletter: { is_visible: true, title: 'اشترك في نشرتنا البريدية', subtitle: 'ليصلك كل جديد من الحلويات والعروض' },
  },
  'page.about': {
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
  },
  'page.contact': { banner: { title: 'تواصل معنا', subtitle: 'يسعدنا تواصلك معنا في أي وقت، نحن هنا لمساعدتك', image_url: '/images/prod-basbousa.jpg' } },
  'page.faq': { banner: { title: 'الأسئلة الشائعة', subtitle: 'كل ما تريد معرفته عن منتجاتنا وخدماتنا', image_url: '/images/cat-oriental.jpg' } },
  'page.products': { banner: { title: 'منتجاتنا', subtitle: 'تشكيلة كاملة من حلوياتنا الفاخرة المحضّرة طازجة بعناية', image_url: '/images/cat-baklava.jpg' } },
  'page.offers': {
    banner: { title: 'عروضنا المميزة', subtitle: 'وفّر أكثر على تشكيلة مختارة من حلوياتنا الفاخرة', image_url: '/images/prod-nest.jpg' },
    hero: { tag: 'خصومات تصل حتى 25%', title: 'عروض لا تُفوّت على ألذّ الحلويات', subtitle: 'اطلب الآن واستمتع بأفضل الأسعار على تشكيلة مختارة من المنتجات الفاخرة.', image_url: '/images/promo-offers.jpg' },
  },
  'page.terms': {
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
  },
  'page.privacy': {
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
  },
  'page.shipping': {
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
  },
}

async function run() {
  await registerExistingImages()

  const existingBanners = await Banners.list()
  if (existingBanners.length === 0) {
    for (const b of banners) await Banners.create(b)
    console.log(`[seed-content] seeded ${banners.length} promo banners`)
  } else {
    console.log('[seed-content] promo banners already present — skipped')
  }

  let seeded = 0
  for (const [key, data] of Object.entries(blocks)) {
    if (await Blocks.seed(key, data)) seeded++
  }
  console.log(`[seed-content] seeded ${seeded} content block(s) (${Object.keys(blocks).length - seeded} already present)`)

  // Logo + footer blurb on site_settings (only fill if empty, never overwrite admin edits).
  await pool.query(
    `UPDATE site_settings
        SET logo_url = COALESCE(NULLIF(logo_url, ''), '/images/logo.png'),
            footer_about = CASE WHEN footer_about = '' THEN $1 ELSE footer_about END
      WHERE id = 1`,
    ['حلويات عربية فاخرة بمذاق لا يُقاوم. نقدّم أجود الحلويات العربية المحضّرة طازجة يومياً بأيادٍ خبيرة.']
  )
  console.log('[seed-content] site logo + footer blurb ensured')
  console.log('[seed-content] done.')
}

run()
  .then(() => pool.end())
  .catch((err) => {
    console.error('[seed-content] FAILED:', err.message)
    pool.end().finally(() => process.exit(1))
  })
