import api from './axios';

export const reportApi = {
  generateReport: async (startDate, endDate) => {
    const response = await api.get('/api/reports', {
      params: {
        startDate: startDate,
        endDate: endDate,
      },
    });
    return response.data;
  },
};

