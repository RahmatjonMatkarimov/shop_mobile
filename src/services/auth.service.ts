import api from './api';
import * as SecureStore from 'expo-secure-store';

export const authService = {
  async login(email: string, password: string) {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.access_token) {
        await SecureStore.setItemAsync('userToken', response.data.access_token);
        if (response.data.user) {
          await SecureStore.setItemAsync('userData', JSON.stringify(response.data.user));
        }
      }
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async refreshToken() {
    try {
      const response = await api.post('/auth/refresh');
      if (response.data.access_token) {
        await SecureStore.setItemAsync('userToken', response.data.access_token);
      }
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async register(data: any) {
    try {
      const response = await api.post('/auth/register', data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  async logout() {
    await SecureStore.deleteItemAsync('userToken');
    await SecureStore.deleteItemAsync('userData');
  },

  async getToken() {
    return await SecureStore.getItemAsync('userToken');
  },

  async getUser() {
    const user = await SecureStore.getItemAsync('userData');
    return user ? JSON.parse(user) : null;
  }
};
