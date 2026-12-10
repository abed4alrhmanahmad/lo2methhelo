// Seeds the database with the exact content currently hard-coded in the frontend
// (src/data/content.js) so the public site renders identically from the DB.
// Idempotent: existing rows (matched by slug / id) are left untouched.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from '../src/db/pool.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ASSETS = path.resolve(__dirname, '../../src/assets/images')
const UPLOADS = path.resolve(__dirname, '../uploads')

function copyImages() {
  fs.mkdirSync(UPLOADS, { recursive: true })
  const files = fs.readdirSync(ASSETS).filter((f) => /\.(jpg|jpeg|png|webp|gif)$/i.test(f))
  for (const f of files) {
    const dest = path.join(UPLOADS, f)
    if (!fs.existsSync(dest)) fs.copyFileSync(path.join(ASSETS, f), dest)
  }
  console.log(`[seed] copied ${files.length} image(s) into backend/uploads`)
}

const categories = [
  { slug: 'baklava', name: 'بقلاوة', image: 'cat-baklava.jpg', sort: 1 },
  { slug: 'oriental', name: 'معجنات شرقية', image: 'cat-pastries-oriental.jpg', sort: 2 },
  { slug: 'cake', name: 'كيك وتورتة', image: 'cat-cake.jpg', sort: 3 },
  { slug: 'assorted', name: 'حلويات متنوعة', image: 'cat-assorted.jpg', sort: 4 },
]

const products = [
  { slug: 'baklava-pistachio', name: 'بقلاوة بالفستق الحلبي', cat: 'baklava', price: 18, old: null, img: 'prod-baklava.jpg', short: 'بقلاوة ذهبية مقرمشة محشوة بالفستق الحلبي الفاخر.', desc: 'بقلاوة فاخرة محضّرة من طبقات العجين الرقيقة المقرمشة والمحشوة بالفستق الحلبي الطازج، مع لمسة من القطر الطبيعي بماء الزهر. تُقدّم طازجة يومياً لتمنحك مذاقاً أصيلاً لا يُقاوم.', weight: '500 غرام', latest: true, best: true },
  { slug: 'kunafa-pistachio', name: 'كنافة بالفستق', cat: 'baklava', price: 15, old: null, img: 'prod-kunafa.jpg', short: 'كنافة ناعمة مزينة بالفستق المطحون والقطر.', desc: 'كنافة شهية بعجينة ذهبية مقرمشة محشوة بالقشطة الطازجة ومغطاة بالفستق المطحون والقطر الطبيعي. مثالية لكل المناسبات.', weight: '750 غرام', latest: false, best: false },
  { slug: 'birds-nest-pistachio', name: 'عش البلبل بالفستق', cat: 'baklava', price: 20, old: 25, img: 'prod-nest.jpg', short: 'أعشاش مقرمشة محشوة بالفستق الحلبي الكامل.', desc: 'حلوى عش البلبل المصنوعة من خيوط الكنافة الرفيعة الملفوفة ومحشوة بالفستق الحلبي الكامل ومغموسة بالقطر. قطع صغيرة فاخرة تناسب الضيافة والهدايا.', weight: '500 غرام', latest: false, best: true },
  { slug: 'cheese-halawa', name: 'حلاوة الجبن', cat: 'oriental', price: 12, old: null, img: 'cat-oriental.jpg', short: 'حلاوة الجبن الطرية محشوة بالقشطة.', desc: 'حلاوة الجبن اللبنانية الأصيلة الطرية، محشوة بالقشطة البلدية ومزينة بالفستق والقطر. مذاق ناعم يذوب في الفم.', weight: '500 غرام', latest: false, best: false },
  { slug: 'basbousa-cream', name: 'بسبوسة بالقشطة', cat: 'oriental', price: 10, old: null, img: 'prod-basbousa.jpg', short: 'بسبوسة السميد الذهبية المسقية بالقطر.', desc: 'بسبوسة طرية محضّرة من السميد وجوز الهند، مسقية بالقطر الطبيعي ومزينة باللوز. حلوى شرقية كلاسيكية بطعم البيت.', weight: '600 غرام', latest: false, best: false },
  { slug: 'barazek-sesame', name: 'برازق بالسمسم', cat: 'oriental', price: 14, old: 17, img: 'prod-barazek.jpg', short: 'برازق مقرمشة بالسمسم والفستق.', desc: 'برازق شامية مقرمشة مغطاة بالسمسم المحمّص من جهة والفستق الحلبي من الجهة الأخرى. ترافق القهوة والشاي بشكل مثالي.', weight: '500 غرام', latest: false, best: false },
  { slug: 'chocolate-cake', name: 'كيكة الشوكولا', cat: 'cake', price: 22, old: null, img: 'prod-cake.jpg', short: 'كيكة شوكولا غنية مزينة بالفواكه الطازجة.', desc: 'كيكة الشوكولا الغنية بطبقات الكريمة الناعمة، مزينة بالفراولة والتوت الطازج. مثالية لأعياد الميلاد والمناسبات السعيدة.', weight: 'وسط - 8 أشخاص', latest: true, best: true },
  { slug: 'chocolate-torte', name: 'تورتة الشوكولا الفاخرة', cat: 'cake', price: 28, old: null, img: 'prod-torte.jpg', short: 'تورتة شوكولا داكنة بطبقات الغاناش.', desc: 'تورتة شوكولا فاخرة بطبقات متعددة من الكيك والغاناش الداكن، مغطاة بصلصة الشوكولا اللامعة. تجربة لعشّاق الشوكولا الحقيقيين.', weight: 'كبير - 12 شخص', latest: false, best: false },
  { slug: 'cake-selection', name: 'تشكيلة التورتة', cat: 'cake', price: 26, old: 32, img: 'cat-cake.jpg', short: 'تشكيلة مختارة من قطع التورتة المتنوعة.', desc: 'تشكيلة مختارة من أشهى قطع التورتة بنكهات الشوكولا والفواكه والكريمة، مقدّمة بعناية لتناسب التجمعات العائلية والضيافة.', weight: '12 قطعة', latest: false, best: false },
  { slug: 'maamoul-dates', name: 'معمول بالتمر', cat: 'assorted', price: 13, old: null, img: 'prod-maamoul.jpg', short: 'معمول السميد الطري محشو بعجينة التمر.', desc: 'معمول تقليدي محضّر من السميد الفاخر ومحشو بعجينة التمر الطبيعية، مزيّن بالسكر الناعم. حلوى الأعياد الأصيلة.', weight: '500 غرام', latest: true, best: false },
  { slug: 'kunafa-cream', name: 'كنافة', cat: 'assorted', price: 24, old: null, img: 'prod-kunafa-cream.jpg', short: 'كنافة ذهبية مقرمشة بحشوة القشطة الطازجة.', desc: 'كنافة فاخرة بعجينة ذهبية مقرمشة من الخارج وطرية من الداخل، محشوة بالقشطة الطازجة ومزينة بالفستق الحلبي المطحون. تُقدّم دافئة لتجربة أصيلة لا تُنسى.', weight: '750 غرام', latest: true, best: true },
  { slug: 'chocolate-dates', name: 'تمر مغطى بالشوكولا', cat: 'assorted', price: 16, old: 20, img: 'prod-chocodates.jpg', short: 'تمر مجدول محشو ومغطى بالشوكولا.', desc: 'تمر مجدول فاخر محشو بالمكسرات ومغطى بالشوكولا البيضاء والداكنة. علبة ضيافة أنيقة تجمع بين الأصالة والفخامة.', weight: 'علبة 24 قطعة', latest: false, best: false },
]

const faqs = [
  { q: 'ما هي أنواع الحلويات المتوفرة لديكم؟', a: 'نوفّر تشكيلة واسعة من الحلويات العربية الفاخرة تشمل البقلاوة والكنافة وعش البلبل والمعمول والبسبوسة والبرازق، بالإضافة إلى الكيك والتورتة والتمر المغطى بالشوكولا.' },
  { q: 'كيف يمكنني إتمام الطلب؟', a: 'ببساطة أضف المنتجات التي ترغب بها إلى السلة، ثم انتقل إلى صفحة الدفع وأدخل معلومات التوصيل، وسنتولّى الباقي. يمكنك أيضاً التواصل معنا مباشرة لطلب كميات خاصة.' },
  { q: 'ما هي مناطق التوصيل المتاحة؟', a: 'نقوم بالتوصيل داخل المدينة والمناطق المجاورة. لمعرفة ما إذا كانت منطقتك مشمولة بالتوصيل، يرجى التواصل معنا. (معلومات مناطق التوصيل قابلة للتحديث.)' },
  { q: 'كم يستغرق توصيل الطلب؟', a: 'يتم تجهيز الطلبات طازجة وتوصيلها عادةً خلال يوم إلى يومين عمل حسب المنطقة ونوع المنتج. الطلبات الخاصة قد تحتاج وقتاً إضافياً.' },
  { q: 'ما هي طرق الدفع المقبولة؟', a: 'ندعم الدفع عند الاستلام، بالإضافة إلى طرق دفع إلكترونية (يتم عرض الطرق المتاحة عند إتمام الطلب). تفاصيل الدفع قابلة للتحديث حسب سياسة المتجر.' },
  { q: 'هل الحلويات طازجة؟', a: 'نعم، نحرص على تحضير جميع منتجاتنا طازجة يومياً باستخدام أجود المكوّنات، ولا نستخدم أي مواد حافظة ضارة.' },
  { q: 'هل يمكنني طلب حلويات مخصّصة للمناسبات؟', a: 'بالتأكيد! نوفّر خدمة الطلبات الخاصة للأعراس والأعياد والمناسبات. تواصل معنا لمناقشة التفاصيل والكميات والتصاميم.' },
  { q: 'كيف أتواصل مع المتجر؟', a: 'يمكنك التواصل معنا عبر صفحة "تواصل معنا" أو من خلال الهاتف وواتساب أو عبر حساباتنا على مواقع التواصل الاجتماعي.' },
]

const settings = {
  name: 'لقمة حلو',
  tagline: 'حلويات عربية فاخرة بمذاق لا يُقاوم',
  phone_display: '+961 70 000 000',
  phone_link: '+96170000000',
  whatsapp: '96170000000',
  email: 'info@loqmethelou.com',
  address_display: 'العنوان قابل للتحديث — يرجى إضافة عنوان المتجر الفعلي',
  hours: 'يومياً من 9:00 صباحاً حتى 11:00 مساءً',
  socials: [
    { label: 'إنستغرام', key: 'instagram', href: '#' },
    { label: 'فيسبوك', key: 'facebook', href: '#' },
    { label: 'تيك توك', key: 'tiktok', href: '#' },
    { label: 'يوتيوب', key: 'youtube', href: '#' },
  ],
}

async function run() {
  copyImages()

  for (const c of categories) {
    await pool.query(
      `INSERT INTO categories (slug, name, image_url, sort_order)
       VALUES ($1,$2,$3,$4) ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.name, `/images/${c.image}`, c.sort]
    )
  }
  console.log('[seed] categories ready')

  let order = 0
  for (const p of products) {
    order += 1
    const { rows } = await pool.query('SELECT id FROM categories WHERE slug = $1', [p.cat])
    const categoryId = rows[0]?.id
    if (!categoryId) throw new Error(`category ${p.cat} missing`)
    await pool.query(
      `INSERT INTO products
        (slug,name,category_id,price,old_price,image_url,short,description,weight,is_latest,is_bestseller,sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (slug) DO NOTHING`,
      [p.slug, p.name, categoryId, p.price, p.old, `/images/${p.img}`, p.short, p.desc, p.weight, p.latest, p.best, order]
    )
  }
  console.log('[seed] products ready')

  let fo = 0
  for (const f of faqs) {
    fo += 1
    const { rows } = await pool.query('SELECT 1 FROM faqs WHERE question = $1', [f.q])
    if (rows.length === 0) {
      await pool.query('INSERT INTO faqs (question, answer, sort_order) VALUES ($1,$2,$3)', [f.q, f.a, fo])
    }
  }
  console.log('[seed] faqs ready')

  await pool.query(
    `INSERT INTO site_settings (id,name,tagline,phone_display,phone_link,whatsapp,email,address_display,hours,socials)
     VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (id) DO NOTHING`,
    [settings.name, settings.tagline, settings.phone_display, settings.phone_link, settings.whatsapp,
      settings.email, settings.address_display, settings.hours, JSON.stringify(settings.socials)]
  )
  console.log('[seed] site settings ready')
  console.log('[seed] done.')
}

run()
  .then(() => pool.end())
  .catch((err) => {
    console.error('[seed] FAILED:', err.message)
    pool.end().finally(() => process.exit(1))
  })
