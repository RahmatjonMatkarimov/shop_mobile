import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { productService } from './product.service';
import { notificationStorage } from './notification.storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  async registerForPushNotificationsAsync() {
    try {
      let token;

      // Android needs a channel
      if (Platform.OS === 'android') {
        try {
          await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
          });
        } catch (e) {
            console.log("Failed to set notification channel (likely Expo Go limitation):", e);
        }
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        // Permission not granted
        return;
      }

      // In a real push setup, we'd get the token here.
      // token = (await Notifications.getExpoPushTokenAsync()).data;
      
      return true;
    } catch (error) {
        console.log("Notification permission error:", error);
        return false;
    }
  },

  async scheduleLocalNotification(title: string, body: string) {
    try {
        await Notifications.scheduleNotificationAsync({
        content: {
            title,
            body,
            sound: true,
        },
        trigger: null, // show immediately
        });
    } catch (error) {
        console.log("Failed to schedule notification (likely Expo Go limitation):", error);
    }
  },

  async checkAndNotifyLowStock() {
    try {
        const products = await productService.getProducts();
        const lowStockItems = products.filter((i: any) => i.quantity <= 5);
        
        let sentPush = false;

        // Only notify for the first few to avoid spam, but loop through all to check/add to history
        for (const item of lowStockItems) {
            const message = `${item.name} faqat ${item.quantity} ${item.unit} qoldi.`;
            const added = await notificationStorage.addNotification(
                "Mahsulot tugamoqda",
                message,
                'low_stock',
                { productId: item.id, categoryId: item.categoryId }
            );
            
            // If strictly added (not duplicate), we might want to flag for push
            if (added) sentPush = true;
        }

        if (sentPush && lowStockItems.length > 0) {
          // Construct a summarized message for all items (or first few)
          const MAX_ITEMS_IN_PUSH = 5;
          const displayItems = lowStockItems.slice(0, MAX_ITEMS_IN_PUSH);
          const remaining = lowStockItems.length - MAX_ITEMS_IN_PUSH;

          const itemList = displayItems
            .map((item: any) => `${item.name}: ${item.quantity} ${item.unit || ''}`)
            .join('\n');

          let body = itemList;
          if (remaining > 0) {
            body += `\n...va yana ${remaining} ta mahsulot.`;
          }

          this.scheduleLocalNotification(
            "Diqqat! Mahsulotlar tugamoqda",
            body
          );
        }
    } catch (e) {
        console.error("Low stock check failed:", e);
    }
  }
};
