// Mirrors the backend/admin order workflow — no invented statuses.
export const STATUS_LABELS = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  delivered: 'تم التوصيل',
  cancelled: 'ملغى',
}

export const PAYMENT_LABELS = {
  cod: 'الدفع عند الاستلام',
  card: 'بطاقة ائتمان',
  wallet: 'محفظة إلكترونية',
}
