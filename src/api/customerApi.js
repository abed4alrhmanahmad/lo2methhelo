import { api } from './client'

// Thin wrapper over the shared fetch client (credentials are already included),
// scoped to the /customer/* endpoints. Keeps call sites readable.
export const customerApi = {
  // auth
  register: (body) => api.post('/customer/auth/register', body),
  login: (body) => api.post('/customer/auth/login', body),
  logout: () => api.post('/customer/auth/logout'),
  me: (opts) => api.get('/customer/auth/me', opts),
  forgotPassword: (body) => api.post('/customer/auth/forgot-password', body),
  resetPassword: (body) => api.post('/customer/auth/reset-password', body),
  // account
  dashboard: () => api.get('/customer/dashboard'),
  getProfile: () => api.get('/customer/profile'),
  updateProfile: (body) => api.patch('/customer/profile', body),
  changePassword: (body) => api.post('/customer/change-password', body),
  // orders
  listOrders: () => api.get('/customer/orders'),
  getOrder: (id) => api.get(`/customer/orders/${id}`),
  // addresses
  listAddresses: () => api.get('/customer/addresses'),
  createAddress: (body) => api.post('/customer/addresses', body),
  updateAddress: (id, body) => api.patch(`/customer/addresses/${id}`, body),
  deleteAddress: (id) => api.del(`/customer/addresses/${id}`),
  setDefaultAddress: (id) => api.patch(`/customer/addresses/${id}/default`),
}
