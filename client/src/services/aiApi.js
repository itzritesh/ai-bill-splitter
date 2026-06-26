import api from './api.js';

export const uploadReceipt = (formData) => {
  return api.post('/ai/receipt', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const analyzeGroup = (groupId) => {
  return api.post('/ai/analyze', { groupId });
};
