import api from './api';

export const categoryService = {
  async getCategories() {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async createCategory(data: { name: string; shopId: number }) {
    try {
      const response = await api.post('/categories', data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async updateCategory(id: number, data: { name: string; shopId: number }) {
    try {
      const response = await api.patch(`/categories/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async deleteCategory(id: number) {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
