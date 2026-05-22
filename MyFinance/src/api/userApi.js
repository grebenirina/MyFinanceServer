import api from './axios';

export const userApi = {
  getUsers: async (filter, search) => {
    const params = {};
    if (filter) params.filter = filter;
    if (search) params.search = search;
    const response = await api.get('/api/users', { params });
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },

  createUser: async (data) => {
    const response = await api.post('/api/users', data);
    return response.data;
  },

  updateUser: async (id, data) => {
    const response = await api.put(`/api/users/${id}`, data);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/api/users/${id}`);
    return response.data || {};
  },
};

