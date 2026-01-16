import api from './api';

export const debtService = {
  async getDebts() {
    try {
      const response = await api.get('/debts');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async createDebt(data: any) {
    try {
      const response = await api.post('/debts', data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async markAsPaid(id: number, amount: number) {
    try {
      const response = await api.post(`/debts/${id}/pay`, { amount });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
