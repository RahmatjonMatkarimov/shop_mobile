import api from './api';
import * as SecureStore from 'expo-secure-store';

export const authService = {
  async login(email: string, password: string) {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.access_token) {
        await SecureStore.setItemAsync('userToken', response.data.access_token);
      }
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async logout() {
    await SecureStore.deleteItemAsync('userToken');
  },

  async getToken() {
    return await SecureStore.getItemAsync('userToken');
  }
};
