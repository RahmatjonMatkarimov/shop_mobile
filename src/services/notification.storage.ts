import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  type: 'low_stock' | 'other';
  data?: any;
}

const STORAGE_KEY = '@shop_notifications';

export const notificationStorage = {
  async getNotifications(): Promise<NotificationItem[]> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  async addNotification(title: string, body: string, type: 'low_stock' | 'other' = 'other', data?: any) {
    try {
      const notifications = await this.getNotifications();
      
      // Duplicate prevention for low_stock: don't show same product notification if unread exists
      if (type === 'low_stock' && data?.productId) {
        const exists = notifications.find(n => 
          n.type === 'low_stock' && 
          n.data?.productId === data.productId && 
          !n.read
        );
        if (exists) return; // Skip if untread notification for this product exists
      }

      const newItem: NotificationItem = {
        id: Date.now().toString() + Math.random().toString().slice(2, 6),
        title,
        body,
        timestamp: Date.now(),
        read: false,
        type,
        data
      };

      const updated = [newItem, ...notifications];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return newItem;
    } catch (e) {
      console.error(e);
    }
  },

  async markAsRead(id: string) {
    try {
      const notifications = await this.getNotifications();
      const updated = notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      );
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  },

  async markAllAsRead() {
    try {
      const notifications = await this.getNotifications();
      const updated = notifications.map(n => ({ ...n, read: true }));
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  },

  async deleteNotification(id: string) {
    try {
      const notifications = await this.getNotifications();
      const updated = notifications.filter(n => n.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  },
  
  async clearAll() {
      try {
          await AsyncStorage.removeItem(STORAGE_KEY);
      } catch(e) {
          console.error(e);
      }
  },

  async getUnreadCount(): Promise<number> {
    try {
      const notifications = await this.getNotifications();
      return notifications.filter(n => !n.read).length;
    } catch (e) {
      return 0;
    }
  }
};
