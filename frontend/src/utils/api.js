import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.response.use(
  res => res.data,
  err => Promise.reject(err.response?.data || { message: 'Network error' })
);

export const shoppingListAPI = {
  getAll: () => api.get('/shopping-list'),
  getOne: (id) => api.get(`/shopping-list/${id}`),
  create: (data) => api.post('/shopping-list', data),
  update: (id, data) => api.put(`/shopping-list/${id}`, data),
  delete: (id) => api.delete(`/shopping-list/${id}`),
  addItem: (id, item) => api.post(`/shopping-list/${id}/items`, item),
  updateItem: (id, itemId, data) => api.put(`/shopping-list/${id}/items/${itemId}`, data),
  deleteItem: (id, itemId) => api.delete(`/shopping-list/${id}/items/${itemId}`),
};

export const pantryAPI = {
  getAll: (params) => api.get('/pantry', { params }),
  getAlerts: () => api.get('/pantry/alerts'),
  create: (data) => api.post('/pantry', data),
  update: (id, data) => api.put(`/pantry/${id}`, data),
  delete: (id) => api.delete(`/pantry/${id}`),
};

export const budgetAPI = {
  getCurrent: (params) => api.get('/budget', { params }),
  getHistory: () => api.get('/budget/history'),
  setBudget: (data) => api.put('/budget/set', data),
  addExpense: (data) => api.post('/budget/expense', data),
  deleteExpense: (budgetId, expenseId) => api.delete(`/budget/expense/${budgetId}/${expenseId}`),
};

export const pricesAPI = {
  getAll: () => api.get('/prices'),
  compare: (item) => api.get('/prices/compare', { params: { item } }),
  getItems: () => api.get('/prices/items'),
  add: (data) => api.post('/prices', data),
  delete: (id) => api.delete(`/prices/${id}`),
};

export const suggestionsAPI = {
  get: (q) => api.get('/suggestions', { params: { q } }),
};
