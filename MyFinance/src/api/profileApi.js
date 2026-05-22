import api from './axios';

export const profileApi = {
  getProfile: async () => {
    const response = await api.get('/api/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/api/profile', profileData);
    return response.data;
  },

  changePassword: async (oldPassword, newPassword, confirmPassword) => {
    const response = await api.post('/api/profile/change-password', {
      oldPassword,
      newPassword,
      confirmPassword,
    });
    return response.data;
  },
};

