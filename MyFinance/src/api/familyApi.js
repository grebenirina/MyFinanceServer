import api from './axios';

export const familyApi = {
  getFamilyInfo: async () => {
    const response = await api.get('/api/family/info');
    return response.data;
  },

  createFamily: async (name) => {
    const response = await api.post('/api/family/create', { name });
    return response.data;
  },

  inviteUser: async (login) => {
    const response = await api.post('/api/family/invite', { login });
    return response.data;
  },

  removeUser: async (userId) => {
    const response = await api.delete(`/api/family/member/${userId}`);
    return response.data || {};
  },

  deleteFamily: async () => {
    const response = await api.delete('/api/family');
    return response.data || {};
  },

  leaveFamily: async () => {
    const response = await api.post('/api/family/leave');
    return response.data || {};
  },
};

