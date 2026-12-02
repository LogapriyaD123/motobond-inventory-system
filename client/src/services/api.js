import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(err, fallback = 'An unexpected error occurred.') {
  return err?.response?.data?.message || err?.message || fallback;
}

export const productsApi = {
  list: (params) => api.get('/products', { params }).then((r) => r.data),
  getById: (id) => api.get(`/products/${id}`).then((r) => r.data),
  create: (payload) => api.post('/products', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/products/${id}`, payload).then((r) => r.data),
  toggleStatus: (id, isActive) => api.patch(`/products/${id}/status`, { isActive }).then((r) => r.data),
};

export const inventoryApi = {
  listRolls: (params) => api.get('/inventory/rolls', { params }).then((r) => r.data),
  receiveStock: (payload) => api.post('/inventory/receive', payload).then((r) => r.data),
  cutTape: (payload) => api.post('/inventory/cut', payload).then((r) => r.data),
  adjustRoll: (payload) => api.post('/inventory/adjust', payload).then((r) => r.data),
  listTransactions: (params) => api.get('/inventory/transactions', { params }).then((r) => r.data),
};

export const vendorsApi = {
  list: (params) => api.get('/vendors', { params }).then((r) => r.data),
  getById: (id) => api.get(`/vendors/${id}`).then((r) => r.data),
  create: (payload) => api.post('/vendors', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/vendors/${id}`, payload).then((r) => r.data),
};

export const dashboardApi = {
  getSummary: () => api.get('/dashboard').then((r) => r.data),
};

export const enquiriesApi = {
  create: (payload) => api.post('/enquiries', payload).then((r) => r.data),
  list: () => api.get('/enquiries').then((r) => r.data),
};
