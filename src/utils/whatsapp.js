// Centralized WhatsApp number/URL normalization.
//
// Accepts any of: a local Lebanese number ("81121965"), a formatted
// international number ("+961 81 121 965"), a bare international number
// ("96181121965"), or an existing wa.me / api.whatsapp.com URL. Produces the
// canonical form so links never break.
//
// Lebanon country code is 961. The helper never duplicates the country code.

const LB_CC = '961'

// Returns digits-only E.164-style number (no '+'), e.g. "96181121965", or ''.
export function normalizeWhatsappNumber(raw) {
  if (!raw) return ''
  // Keep only digits — this strips '+', spaces, hyphens, parentheses, URL
  // scheme/host and any percent-encoding noise from a pasted wa.me link.
  let digits = String(raw).replace(/\D/g, '')
  if (!digits) return ''

  // Drop an international access prefix ("00" => already-stripped '+').
  if (digits.startsWith('00')) digits = digits.slice(2)

  if (digits.startsWith(LB_CC)) {
    // Already carries the country code — use as-is (no duplication).
    return digits
  }

  // Local number: drop a leading trunk zero, then add the country code once.
  digits = digits.replace(/^0+/, '')
  if (!digits) return ''
  return LB_CC + digits
}

// Returns a canonical WhatsApp URL, or '' when there is no usable number.
export function whatsappUrl(raw) {
  const n = normalizeWhatsappNumber(raw)
  return n ? `https://wa.me/${n}` : ''
}
