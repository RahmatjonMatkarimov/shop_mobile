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

  async getTopSelling(limit = 5) {
    try {
      const response = await api.get('/statistics/top-selling', {
        params: { limit }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async getCategoryStats() {
    try {
      const response = await api.get('/statistics/categories');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async exportSales() {
    try {
      const response = await api.get('/statistics/export', {
        responseType: 'arraybuffer'
      });
      return Buffer.from(response.data).toString('base64');
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
