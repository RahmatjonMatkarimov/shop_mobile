import api from './api';

export const saleService = {
  async createSale(saleData: any) {
    try {
      const response = await api.post('/sales', saleData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async getSales() {
    try {
      const response = await api.get('/sales');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async clearSales() {
    try {
      const response = await api.delete('/sales/all');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
