import { api } from '../api/client'

// Thin admin API surface. All calls hit /api/admin/* and require a session cookie.
export const adminApi = {
  summary: () => api.get('/admin/summary'),

  // Products
  listProducts: () => api.get('/admin/products'),
  getProduct: (id) => api.get(`/admin/products/${id}`),
  createProduct: (body) => api.post('/admin/products', body),
  updateProduct: (id, body) => api.put(`/admin/products/${id}`, body),
  deleteProduct: (id) => api.del(`/admin/products/${id}`),

  // Categories
  listCategories: () => api.get('/admin/categories'),
  createCategory: (body) => api.post('/admin/categories', body),
  updateCategory: (id, body) => api.put(`/admin/categories/${id}`, body),
  deleteCategory: (id) => api.del(`/admin/categories/${id}`),

  // FAQ
  listFaqs: () => api.get('/admin/faqs'),
  createFaq: (body) => api.post('/admin/faqs', body),
  updateFaq: (id, body) => api.put(`/admin/faqs/${id}`, body),
  deleteFaq: (id) => api.del(`/admin/faqs/${id}`),

  // Settings
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (body) => api.put('/admin/settings', body),

  // Orders
  listOrders: () => api.get('/admin/orders'),
  getOrder: (id) => api.get(`/admin/orders/${id}`),
  setOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),

  // Messages
  listMessages: () => api.get('/admin/messages'),
  markMessageRead: (id, is_read) => api.put(`/admin/messages/${id}/read`, { is_read }),
  deleteMessage: (id) => api.del(`/admin/messages/${id}`),

  // Subscribers
  listSubscribers: () => api.get('/admin/subscribers'),
  deleteSubscriber: (id) => api.del(`/admin/subscribers/${id}`),

  // Image upload (multipart)
  uploadImage: async (file) => {
    const fd = new FormData()
    fd.append('image', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd, credentials: 'include' })
    const json = await res.json().catch(() => null)
    if (!res.ok || !json?.success) throw new Error(json?.error?.message || 'فشل رفع الصورة')
    return json.data // { image_url, asset }
  },

  // Media library
  listMedia: (search) => api.get('/admin/media' + (search ? `?search=${encodeURIComponent(search)}` : '')),
  mediaUsage: (id) => api.get(`/admin/media/${id}/usage`),
  deleteMedia: (id, force) => api.del(`/admin/media/${id}${force ? '?force=true' : ''}`),

  // Promo banners
  listBanners: () => api.get('/admin/banners'),
  createBanner: (body) => api.post('/admin/banners', body),
  updateBanner: (id, body) => api.put(`/admin/banners/${id}`, body),
  deleteBanner: (id) => api.del(`/admin/banners/${id}`),

  // Content blocks
  getContent: (key) => api.get(`/admin/content/${key}`),
  saveContent: (key, data) => api.put(`/admin/content/${key}`, { data }),

  // Admin account security (base is /api, so these hit /api/auth/*)
  changePassword: (currentPassword, newPassword) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
  changeEmail: (newEmail, currentPassword) =>
    api.post('/auth/change-email', { newEmail, currentPassword }),
}
