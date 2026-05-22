import api from './axios';

export const budgetApi = {
  getAllBudgets: async () => {
    const response = await api.get('/api/budgets');
    return response.data;
  },

  updateCurrentBudget: async (name, targetIncome, targetExpense) => {
    const response = await api.put('/api/budgets/current', {
      name,
      targetIncome,
      targetExpense,
    });
    return response.data;
  },
};

