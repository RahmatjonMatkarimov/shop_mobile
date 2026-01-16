import api from './api';

export const shopService = {
  async getShops() {
    try {
      const response = await api.get('/shops');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async createShop(data: { name: string; description?: string }) {
    try {
      const response = await api.post('/shops', data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async updateShop(id: number, data: { name: string; description?: string }) {
    try {
      const response = await api.patch(`/shops/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async deleteShop(id: number) {
    try {
      const response = await api.delete(`/shops/${id}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
