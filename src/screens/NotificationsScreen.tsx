import React, { useState, useEffect } from "react";
import { StyleSheet, FlatList, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Card, useTheme, IconButton, Button } from "react-native-paper";
import Header from "../components/Header";
import {
  notificationStorage,
  NotificationItem,
} from "../services/notification.storage";
import { format } from "date-fns";
import { uz } from "date-fns/locale";
import {
  Bell,
  Trash2,
  CheckCheck,
  AlertTriangle,
  Eye,
  X,
} from "lucide-react-native";

const NotificationsScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await notificationStorage.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await notificationStorage.deleteNotification(id);
    fetchNotifications();
  };

  const handleMarkAllRead = async () => {
    await notificationStorage.markAllAsRead();
    fetchNotifications();
  };

  const handleClearAll = async () => {
    await notificationStorage.clearAll();
    fetchNotifications();
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Header
        title="Bildirishnomalar"
        isBack
        rightComponent={
          notifications.length > 0 ? (
            <View style={{ flexDirection: "row" }}>
              <IconButton
                icon={() => (
                  <CheckCheck size={24} color={theme.colors.primary} />
                )}
                onPress={handleMarkAllRead}
              />
              <IconButton
                icon={() => <Trash2 size={24} color={theme.colors.error} />}
                onPress={handleClearAll}
              />
            </View>
          ) : undefined
        }
      />

      {loading ? (
        <ActivityIndicator size="large" style={styles.loader} />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Bell size={64} color={theme.colors.outline} />
              <Text variant="titleMedium" style={styles.emptyText}>
                Bildirishnomalar yo'q
              </Text>
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Xavotir olmang, hammasi joyida!
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: item.read
                    ? theme.colors.surface
                    : theme.colors.elevation.level2,
                  borderLeftWidth: 4,
                  borderLeftColor: item.read
                    ? "transparent"
                    : theme.colors.error,
                },
              ]}
            >
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  {item.type === "low_stock" ? (
                    <AlertTriangle
                      size={24}
                      color={
                        item.read
                          ? theme.colors.onSurfaceVariant
                          : theme.colors.error
                      }
                    />
                  ) : (
                    <Bell size={24} color={theme.colors.primary} />
                  )}
                </View>
                <View style={styles.textContainer}>
                  <Text
                    variant="titleSmall"
                    style={{
                      fontWeight: item.read ? "400" : "700",
                      marginBottom: 2,
                    }}
                  >
                    {item.title}
                  </Text>
                  <Text
                    variant="bodyMedium"
                    numberOfLines={4}
                    style={{ color: theme.colors.onSurfaceVariant }}
                  >
                    {item.body}
                  </Text>
                  <Text
                    variant="labelSmall"
                    style={{ color: theme.colors.outline, marginTop: 4 }}
                  >
                    {format(item.timestamp, "d MMMM, HH:mm", { locale: uz })}
                  </Text>
                </View>
              </View>

              <View style={styles.actionsContainer}>
                {item.data?.categoryId && (
                  <IconButton
                    icon={() => <Eye size={20} color={theme.colors.primary} />}
                    onPress={() =>
                      navigation.navigate("Home", {
                        screen: "Kategoriyalar",
                        params: {
                          screen: "CategoryProducts",
                          params: { categoryId: item.data.categoryId },
                        },
                      })
                    }
                  />
                )}
                <IconButton
                  icon={() => (
                    <X size={20} color={theme.colors.onSurfaceVariant} />
                  )}
                  onPress={() => handleDelete(item.id)}
                />
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 8, paddingTop: 18 },
  list: { paddingHorizontal: 8, paddingBottom: 80, paddingTop: 4 },
  card: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingRight: 4,
  },
  cardContent: {
    flexDirection: "row",
    flex: 1,
    padding: 12,
    alignItems: "flex-start",
  },
  iconContainer: { marginRight: 12, marginTop: 2 },
  textContainer: { flex: 1 },
  actionsContainer: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 4,
  },
  loader: { marginTop: 50 },
  emptyContainer: { alignItems: "center", marginTop: 100, gap: 16 },
  emptyText: { marginTop: 8 },
});

export default NotificationsScreen;
