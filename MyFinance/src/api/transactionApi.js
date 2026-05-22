import api from './axios';

export const transactionApi = {
  getExpenses: async () => {
    const response = await api.get('/api/transactions/expenses');
    return response.data;
  },

  getIncomes: async () => {
    const response = await api.get('/api/transactions/incomes');
    return response.data;
  },

  getStatistics: async () => {
    const response = await api.get('/api/transactions/statistics');
    return response.data;
  },

  createExpense: async (data) => {
    const response = await api.post('/api/transactions/expense', data);
    return response.data;
  },

  createIncome: async (data) => {
    const response = await api.post('/api/transactions/income', data);
    return response.data;
  },
  deleteExpense: async (id) => {
    const response = await api.delete(`/api/transactions/expense/${id}`);
    return response.data || {};
  },
  deleteIncome: async (id) => {
    const response = await api.delete(`/api/transactions/income/${id}`);
    return response.data || {};
  },

  updateExpense: async (id, data) => {
    const response = await api.put(`/api/transactions/expense/${id}`, data);
    return response.data;
  },

  updateIncome: async (id, data) => {
    const response = await api.put(`/api/transactions/income/${id}`, data);
    return response.data;
  },
};

