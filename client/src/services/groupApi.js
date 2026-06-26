import api from './api.js';

export const getGroups = () => api.get('/groups');

export const getGroupById = (id) => api.get(`/groups/${id}`);

export const createGroup = (data) => api.post('/groups', data);

export const updateGroup = (id, data) => api.put(`/groups/${id}`, data);

export const deleteGroup = (id) => api.delete(`/groups/${id}`);

export const inviteMember = (id, email) => api.post(`/groups/${id}/invite`, { email });

export const removeMember = (id, userId) => api.delete(`/groups/${id}/remove/${userId}`);
