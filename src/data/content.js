// ============================================================
//  لقمة حلو — static UI constants.
//  Business content (products, categories, offers, FAQ, site info) now comes
//  from the backend API via ContentContext. These values are presentation-only
//  and intentionally stay in code.
// ============================================================

export const CURRENCY = '$'

// ---- Navigation (RTL: first item renders at the right) ----
// Route configuration — part of the app shell, not editable business data.
export const navLinks = [
  { label: 'الرئيسية', to: '/' },
  { label: 'المنتجات', to: '/products' },
  { label: 'العروض', to: '/offers' },
  { label: 'من نحن', to: '/about' },
  { label: 'تواصل معنا', to: '/contact' }
]

// ---- Product sort options (client-side sorting on the Products page) ----
export const sortOptions = [
  { value: 'default', label: 'الترتيب الافتراضي' },
  { value: 'price-asc', label: 'السعر: من الأقل للأعلى' },
  { value: 'price-desc', label: 'السعر: من الأعلى للأقل' },
  { value: 'name', label: 'الاسم (أبجدي)' }
]

// Fallback site info used only before settings load / if the API is unreachable,
// so the footer and contact page never render blank.
export const siteFallback = {
  name: 'لقمة حلو',
  tagline: 'حلويات عربية فاخرة بمذاق لا يُقاوم',
  phoneDisplay: '',
  phoneLink: '',
  whatsapp: '',
  email: '',
  addressDisplay: '',
  hours: '',
  socials: []
}
