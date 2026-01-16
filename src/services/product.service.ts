import api from './api';

export const productService = {
  async getProducts() {
    try {
      const response = await api.get('/products');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async getProductById(id: number) {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async getProductByBarcode(barcode: string) {
    try {
      const response = await api.get(`/products/barcode/${barcode}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async searchProducts(query: string) {
    try {
      const response = await api.get(`/products/search?q=${query}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async createProduct(data: any) {
    try {
      const response = await api.post('/products', data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async updateProduct(id: number, data: any) {
    try {
      const response = await api.patch(`/products/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async updateProductStock(id: number, quantity: number) {
    try {
      const response = await api.patch(`/products/${id}/stock`, { quantity });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async deleteProduct(id: number) {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  }
};
