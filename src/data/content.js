// ============================================================
//  لقمة حلو — central content / data source (frontend demo data)
//  NOTE: Prices below are placeholder demo values for the storefront
//  prototype. Replace with real business data before going live.
// ============================================================

import catBaklava from '../assets/images/cat-baklava.jpg'
import catPastriesOriental from '../assets/images/cat-pastries-oriental.jpg'
import catCake from '../assets/images/cat-cake.jpg'
import catAssorted from '../assets/images/cat-assorted.jpg'

import prodBaklava from '../assets/images/prod-baklava.jpg'
import prodKunafaPistachio from '../assets/images/prod-kunafa.jpg'
import prodNest from '../assets/images/prod-nest.jpg'
import prodOriental from '../assets/images/cat-oriental.jpg'
import prodBasbousa from '../assets/images/prod-basbousa.jpg'
import prodBarazek from '../assets/images/prod-barazek.jpg'
import prodCake from '../assets/images/prod-cake.jpg'
import prodTorte from '../assets/images/prod-torte.jpg'
import prodCakeSel from '../assets/images/cat-cake.jpg'
import prodMaamoul from '../assets/images/prod-maamoul.jpg'
import prodKunafaCream from '../assets/images/prod-kunafa-cream.jpg'
import prodChocodates from '../assets/images/prod-chocodates.jpg'

export const CURRENCY = '$'

// ---- Navigation (RTL: first item renders at the right) ----
export const navLinks = [
  { label: 'الرئيسية', to: '/' },
  { label: 'المنتجات', to: '/products' },
  { label: 'العروض', to: '/offers' },
  { label: 'من نحن', to: '/about' },
  { label: 'تواصل معنا', to: '/contact' }
]

// ---- Categories (RTL: first item renders at the right) ----
export const categories = [
  { id: 'baklava', name: 'بقلاوة', image: catBaklava },
  { id: 'oriental', name: 'معجنات شرقية', image: catPastriesOriental },
  { id: 'cake', name: 'كيك وتورتة', image: catCake },
  { id: 'assorted', name: 'حلويات متنوعة', image: catAssorted }
]

export const categoryName = (id) => categories.find((c) => c.id === id)?.name || ''

// ---- Products catalog ----
export const products = [
  {
    id: 1,
    slug: 'baklava-pistachio',
    name: 'بقلاوة بالفستق الحلبي',
    category: 'baklava',
    price: 18,
    image: prodBaklava,
    short: 'بقلاوة ذهبية مقرمشة محشوة بالفستق الحلبي الفاخر.',
    description:
      'بقلاوة فاخرة محضّرة من طبقات العجين الرقيقة المقرمشة والمحشوة بالفستق الحلبي الطازج، مع لمسة من القطر الطبيعي بماء الزهر. تُقدّم طازجة يومياً لتمنحك مذاقاً أصيلاً لا يُقاوم.',
    weight: '500 غرام',
    tags: ['latest', 'bestseller']
  },
  {
    id: 2,
    slug: 'kunafa-pistachio',
    name: 'كنافة بالفستق',
    category: 'baklava',
    price: 15,
    image: prodKunafaPistachio,
    short: 'كنافة ناعمة مزينة بالفستق المطحون والقطر.',
    description:
      'كنافة شهية بعجينة ذهبية مقرمشة محشوة بالقشطة الطازجة ومغطاة بالفستق المطحون والقطر الطبيعي. مثالية لكل المناسبات.',
    weight: '750 غرام',
    tags: ['latest']
  },
  {
    id: 3,
    slug: 'birds-nest-pistachio',
    name: 'عش البلبل بالفستق',
    category: 'baklava',
    price: 20,
    oldPrice: 25,
    image: prodNest,
    short: 'أعشاش مقرمشة محشوة بالفستق الحلبي الكامل.',
    description:
      'حلوى عش البلبل المصنوعة من خيوط الكنافة الرفيعة الملفوفة ومحشوة بالفستق الحلبي الكامل ومغموسة بالقطر. قطع صغيرة فاخرة تناسب الضيافة والهدايا.',
    weight: '500 غرام',
    tags: ['offer', 'bestseller']
  },
  {
    id: 4,
    slug: 'cheese-halawa',
    name: 'حلاوة الجبن',
    category: 'oriental',
    price: 12,
    image: prodOriental,
    short: 'حلاوة الجبن الطرية محشوة بالقشطة.',
    description:
      'حلاوة الجبن اللبنانية الأصيلة الطرية، محشوة بالقشطة البلدية ومزينة بالفستق والقطر. مذاق ناعم يذوب في الفم.',
    weight: '500 غرام',
    tags: []
  },
  {
    id: 5,
    slug: 'basbousa-cream',
    name: 'بسبوسة بالقشطة',
    category: 'oriental',
    price: 10,
    image: prodBasbousa,
    short: 'بسبوسة السميد الذهبية المسقية بالقطر.',
    description:
      'بسبوسة طرية محضّرة من السميد وجوز الهند، مسقية بالقطر الطبيعي ومزينة باللوز. حلوى شرقية كلاسيكية بطعم البيت.',
    weight: '600 غرام',
    tags: ['latest']
  },
  {
    id: 6,
    slug: 'barazek-sesame',
    name: 'برازق بالسمسم',
    category: 'oriental',
    price: 14,
    oldPrice: 17,
    image: prodBarazek,
    short: 'برازق مقرمشة بالسمسم والفستق.',
    description:
      'برازق شامية مقرمشة مغطاة بالسمسم المحمّص من جهة والفستق الحلبي من الجهة الأخرى. ترافق القهوة والشاي بشكل مثالي.',
    weight: '500 غرام',
    tags: ['offer']
  },
  {
    id: 7,
    slug: 'chocolate-cake',
    name: 'كيكة الشوكولا',
    category: 'cake',
    price: 22,
    image: prodCake,
    short: 'كيكة شوكولا غنية مزينة بالفواكه الطازجة.',
    description:
      'كيكة الشوكولا الغنية بطبقات الكريمة الناعمة، مزينة بالفراولة والتوت الطازج. مثالية لأعياد الميلاد والمناسبات السعيدة.',
    weight: 'وسط - 8 أشخاص',
    tags: ['latest', 'bestseller']
  },
  {
    id: 8,
    slug: 'chocolate-torte',
    name: 'تورتة الشوكولا الفاخرة',
    category: 'cake',
    price: 28,
    image: prodTorte,
    short: 'تورتة شوكولا داكنة بطبقات الغاناش.',
    description:
      'تورتة شوكولا فاخرة بطبقات متعددة من الكيك والغاناش الداكن، مغطاة بصلصة الشوكولا اللامعة. تجربة لعشّاق الشوكولا الحقيقيين.',
    weight: 'كبير - 12 شخص',
    tags: []
  },
  {
    id: 9,
    slug: 'cake-selection',
    name: 'تشكيلة التورتة',
    category: 'cake',
    price: 26,
    oldPrice: 32,
    image: prodCakeSel,
    short: 'تشكيلة مختارة من قطع التورتة المتنوعة.',
    description:
      'تشكيلة مختارة من أشهى قطع التورتة بنكهات الشوكولا والفواكه والكريمة، مقدّمة بعناية لتناسب التجمعات العائلية والضيافة.',
    weight: '12 قطعة',
    tags: ['offer']
  },
  {
    id: 10,
    slug: 'maamoul-dates',
    name: 'معمول بالتمر',
    category: 'assorted',
    price: 13,
    image: prodMaamoul,
    short: 'معمول السميد الطري محشو بعجينة التمر.',
    description:
      'معمول تقليدي محضّر من السميد الفاخر ومحشو بعجينة التمر الطبيعية، مزيّن بالسكر الناعم. حلوى الأعياد الأصيلة.',
    weight: '500 غرام',
    tags: ['latest']
  },
  {
    id: 11,
    slug: 'kunafa-cream',
    name: 'كنافة',
    category: 'assorted',
    price: 24,
    image: prodKunafaCream,
    short: 'كنافة ذهبية مقرمشة بحشوة القشطة الطازجة.',
    description:
      'كنافة فاخرة بعجينة ذهبية مقرمشة من الخارج وطرية من الداخل، محشوة بالقشطة الطازجة ومزينة بالفستق الحلبي المطحون. تُقدّم دافئة لتجربة أصيلة لا تُنسى.',
    weight: '750 غرام',
    tags: ['bestseller']
  },
  {
    id: 12,
    slug: 'chocolate-dates',
    name: 'تمر مغطى بالشوكولا',
    category: 'assorted',
    price: 16,
    oldPrice: 20,
    image: prodChocodates,
    short: 'تمر مجدول محشو ومغطى بالشوكولا.',
    description:
      'تمر مجدول فاخر محشو بالمكسرات ومغطى بالشوكولا البيضاء والداكنة. علبة ضيافة أنيقة تجمع بين الأصالة والفخامة.',
    weight: 'علبة 24 قطعة',
    tags: ['offer']
  }
]

// ---- Selectors ----
export const getProductBySlug = (slug) => products.find((p) => p.slug === slug)
export const getLatest = () =>
  ['baklava-pistachio', 'kunafa-cream', 'maamoul-dates', 'chocolate-cake'].map(getProductBySlug)
export const getOffers = () => products.filter((p) => p.oldPrice)
export const getRelated = (product, count = 4) =>
  products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, count)

export const sortOptions = [
  { value: 'default', label: 'الترتيب الافتراضي' },
  { value: 'price-asc', label: 'السعر: من الأقل للأعلى' },
  { value: 'price-desc', label: 'السعر: من الأعلى للأقل' },
  { value: 'name', label: 'الاسم (أبجدي)' }
]

// ---- FAQ ----
export const faqs = [
  {
    q: 'ما هي أنواع الحلويات المتوفرة لديكم؟',
    a: 'نوفّر تشكيلة واسعة من الحلويات العربية الفاخرة تشمل البقلاوة والكنافة وعش البلبل والمعمول والبسبوسة والبرازق، بالإضافة إلى الكيك والتورتة والتمر المغطى بالشوكولا.'
  },
  {
    q: 'كيف يمكنني إتمام الطلب؟',
    a: 'ببساطة أضف المنتجات التي ترغب بها إلى السلة، ثم انتقل إلى صفحة الدفع وأدخل معلومات التوصيل، وسنتولّى الباقي. يمكنك أيضاً التواصل معنا مباشرة لطلب كميات خاصة.'
  },
  {
    q: 'ما هي مناطق التوصيل المتاحة؟',
    a: 'نقوم بالتوصيل داخل المدينة والمناطق المجاورة. لمعرفة ما إذا كانت منطقتك مشمولة بالتوصيل، يرجى التواصل معنا. (معلومات مناطق التوصيل قابلة للتحديث.)'
  },
  {
    q: 'كم يستغرق توصيل الطلب؟',
    a: 'يتم تجهيز الطلبات طازجة وتوصيلها عادةً خلال يوم إلى يومين عمل حسب المنطقة ونوع المنتج. الطلبات الخاصة قد تحتاج وقتاً إضافياً.'
  },
  {
    q: 'ما هي طرق الدفع المقبولة؟',
    a: 'ندعم الدفع عند الاستلام، بالإضافة إلى طرق دفع إلكترونية (يتم عرض الطرق المتاحة عند إتمام الطلب). تفاصيل الدفع قابلة للتحديث حسب سياسة المتجر.'
  },
  {
    q: 'هل الحلويات طازجة؟',
    a: 'نعم، نحرص على تحضير جميع منتجاتنا طازجة يومياً باستخدام أجود المكوّنات، ولا نستخدم أي مواد حافظة ضارة.'
  },
  {
    q: 'هل يمكنني طلب حلويات مخصّصة للمناسبات؟',
    a: 'بالتأكيد! نوفّر خدمة الطلبات الخاصة للأعراس والأعياد والمناسبات. تواصل معنا لمناقشة التفاصيل والكميات والتصاميم.'
  },
  {
    q: 'كيف أتواصل مع المتجر؟',
    a: 'يمكنك التواصل معنا عبر صفحة "تواصل معنا" أو من خلال الهاتف وواتساب أو عبر حساباتنا على مواقع التواصل الاجتماعي.'
  }
]

// ---- Site / contact info (placeholder — update with real details) ----
export const site = {
  name: 'لقمة حلو',
  tagline: 'حلويات عربية فاخرة بمذاق لا يُقاوم',
  phoneDisplay: '+961 70 000 000',
  phoneLink: '+96170000000',
  whatsapp: '96170000000',
  email: 'info@loqmethelou.com',
  addressDisplay: 'العنوان قابل للتحديث — يرجى إضافة عنوان المتجر الفعلي',
  hours: 'يومياً من 9:00 صباحاً حتى 11:00 مساءً',
  socials: [
    { label: 'إنستغرام', key: 'instagram', href: '#' },
    { label: 'فيسبوك', key: 'facebook', href: '#' },
    { label: 'تيك توك', key: 'tiktok', href: '#' },
    { label: 'يوتيوب', key: 'youtube', href: '#' }
  ]
}
