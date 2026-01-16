import api from './api';
import { Buffer } from 'buffer';

export const statisticsService = {
  async getDashboardStats(startDate?: string, endDate?: string) {
    try {
      const response = await api.get('/statistics/dashboard', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async getSalesStats(startDate?: string, endDate?: string) {
    try {
      const response = await api.get('/statistics/sales', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async getTopSelling(shopId?: number, limit = 5) {
    try {
      const response = await api.get('/statistics/top-selling', {
        params: { shopId, limit }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async getCategoryStats(shopId?: number) {
    try {
      const response = await api.get('/statistics/categories', {
        params: { shopId }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async exportSales(shopId?: number) {
    try {
      const response = await api.get('/statistics/export', {
        params: { shopId },
        responseType: 'arraybuffer'
      });
      return Buffer.from(response.data).toString('base64');
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
