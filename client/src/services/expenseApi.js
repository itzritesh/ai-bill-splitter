import api from './api.js';

export const getExpenses = (groupId) => {
  const url = groupId ? `/expenses?groupId=${groupId}` : '/expenses';
  return api.get(url);
};

export const createExpense = (data) => api.post('/expenses', data);

export const updateExpense = (id, data) => api.put(`/expenses/${id}`, data);

export const deleteExpense = (id) => api.delete(`/expenses/${id}`);

// Settlement endpoints
export const getSettlement = (groupId) => api.get(`/settlement/${groupId}`);

export const settleTransaction = (groupId, data) => api.post(`/settlement/${groupId}/pay`, data);

// Analytics endpoints
export const getAnalytics = (groupId) => api.get(`/analytics/${groupId}`);
