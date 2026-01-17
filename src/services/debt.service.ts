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
  },

  async updateDebt(id: number, data: any) {
    try {
      const response = await api.patch(`/debts/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async deleteDebt(id: number) {
    try {
      const response = await api.delete(`/debts/${id}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
