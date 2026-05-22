import api from './axios';

export const authApi = {
  login: async (login, password) => {
    const response = await api.post('/api/auth/login', { login, password });
    return response.data;
  },

  register: async (login, password, firstName, lastName) => {
    const response = await api.post('/api/auth/register', {
      login,
      password,
      firstName,
      lastName,
    });
    return response.data;
  },
};


