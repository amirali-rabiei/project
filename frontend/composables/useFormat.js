export const toman = (n) => `${Number(n || 0).toLocaleString('fa-IR')} تومان`
export const faDate = (d) => new Date(d).toLocaleDateString('fa-IR')

export const orderStatus = {
  PENDING: 'در انتظار پرداخت',
  PAID: 'در حال آماده‌سازی',
  DELIVERED: 'تحویل شده',
  CANCELED: 'لغو شده',
}

export const ticketStatus = {
  OPEN: 'در انتظار پاسخ',
  ANSWERED: 'پاسخ داده شده',
  CLOSED: 'بسته',
}
