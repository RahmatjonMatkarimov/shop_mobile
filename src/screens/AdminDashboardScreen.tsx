import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import {
  Appbar,
  List,
  FAB,
  Portal,
  Button,
  TextInput,
  Text,
  useTheme,
  SegmentedButtons,
  Avatar,
  Surface,
  IconButton,
} from "react-native-paper";
import { CustomColors } from "../theme";
import { authService } from "../services/auth.service";
import api from "../services/api";
import Header from "../components/Header";
import { Shield, ShieldAlert, User, Trash2, LogOut } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MinimalModal from "../components/MinimalModal";

interface AdminDashboardProps {
  setUserToken: (token: string | null) => void;
}

import { useSafeAreaInsets } from "react-native-safe-area-context";

const AdminDashboardScreen: React.FC<AdminDashboardProps> = ({
  setUserToken,
}) => {
  const insets = useSafeAreaInsets();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [visible, setVisible] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER",
  });
  const theme = useTheme();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (error) {
      console.error(error);
      Alert.alert("Xatolik", "Foydalanuvchilarni yuklashda xatolik");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const handleCreateUser = async () => {
    try {
      await api.post("/users", newUser);
      setVisible(false);
      setNewUser({ name: "", email: "", password: "", role: "USER" });
      fetchUsers();
      Alert.alert("Muvaffaqiyatli", "Foydalanuvchi yaratildi");
    } catch (error) {
      console.error(error);
      Alert.alert("Xatolik", "Foydalanuvchi yaratishda xatolik");
    }
  };

  const handleDeleteUser = (id: number) => {
    Alert.alert(
      "O'chirish",
      "Haqiqatan ham bu foydalanuvchini o'chirmoqchimisiz?",
      [
        { text: "Bekor qilish", style: "cancel" },
        {
          text: "O'chirish",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/users/${id}`);
              fetchUsers();
            } catch (error) {
              Alert.alert("Xatolik", "O'chirishda xatolik");
            }
          },
        },
      ],
    );
  };

  const handleLogout = () => {
    authService.logout();
    setUserToken(null);
  };

  const getInitials = (name: string) => {
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top", "left", "right"]}
    >
      <Header
        title="Admin Dashboard"
        subtitle="Foydalanuvchilar boshqaruvi"
        rightComponent={
          <IconButton
            icon={() => <LogOut size={24} color={theme.colors.error} />}
            onPress={handleLogout}
          />
        }
      />

      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Surface
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
                borderWidth: 1,
              },
            ]}
            elevation={0}
          >
            <View style={styles.cardContent}>
              <Avatar.Text
                size={48}
                label={getInitials(item.name)}
                style={{
                  backgroundColor:
                    item.role === "ADMIN"
                      ? theme.colors.primaryContainer
                      : theme.colors.secondaryContainer,
                }}
                color={
                  item.role === "ADMIN"
                    ? theme.colors.primary
                    : theme.colors.secondary
                }
                labelStyle={{ fontWeight: "bold" }}
              />

              <View style={styles.userInfo}>
                <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
                  {item.name}
                </Text>
                <Text variant="bodySmall" style={{ opacity: 0.6 }}>
                  {item.email}
                </Text>
                <View
                  style={[
                    styles.roleBadge,
                    {
                      backgroundColor:
                        item.role === "ADMIN"
                          ? theme.colors.primaryContainer
                          : theme.colors.secondaryContainer,
                    },
                  ]}
                >
                  {item.role === "ADMIN" ? (
                    <Shield size={12} color={theme.colors.primary} />
                  ) : (
                    <User size={12} color={theme.colors.secondary} />
                  )}
                  <Text
                    style={[
                      styles.roleText,
                      {
                        color:
                          item.role === "ADMIN"
                            ? theme.colors.primary
                            : theme.colors.secondary,
                      },
                    ]}
                  >
                    {item.role}
                  </Text>
                </View>
              </View>

              <IconButton
                icon={() => <Trash2 size={20} color={theme.colors.error} />}
                onPress={() => handleDeleteUser(item.id)}
              />
            </View>
          </Surface>
        )}
      />

      <MinimalModal
        visible={visible}
        onClose={() => setVisible(false)}
        title="Yangi foydalanuvchi"
      >
        <View>
          <TextInput
            label="Ism"
            value={newUser.name}
            onChangeText={(text) => setNewUser({ ...newUser, name: text })}
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="Email"
            value={newUser.email}
            onChangeText={(text) => setNewUser({ ...newUser, email: text })}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            mode="outlined"
          />
          <TextInput
            label="Parol"
            value={newUser.password}
            onChangeText={(text) => setNewUser({ ...newUser, password: text })}
            style={styles.input}
            secureTextEntry
            mode="outlined"
          />
          <View style={{ marginTop: 10, marginBottom: 20 }}>
            <Text variant="labelMedium" style={{ marginBottom: 8 }}>
              Rolni tanlang
            </Text>
            <SegmentedButtons
              value={newUser.role}
              onValueChange={(value) => setNewUser({ ...newUser, role: value })}
              buttons={[
                { value: "USER", label: "User", icon: "account" },
                { value: "ADMIN", label: "Admin", icon: "shield" },
              ]}
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              gap: 12,
            }}
          >
            <Button onPress={() => setVisible(false)}>Bekor qilish</Button>
            <Button mode="contained" onPress={handleCreateUser}>
              Yaratish
            </Button>
          </View>
        </View>
      </MinimalModal>

      <FAB
        style={[
          styles.fab,
          { backgroundColor: theme.colors.primary, bottom: 20 + insets.bottom },
        ]}
        icon="plus"
        color="white"
        onPress={() => setVisible(true)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: { padding: 16, paddingBottom: 80 },
  card: { borderRadius: 16, marginBottom: 12 },
  cardContent: { flexDirection: "row", alignItems: "center", padding: 16 },
  userInfo: { flex: 1, marginLeft: 16 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
    gap: 4,
  },
  roleText: { fontSize: 10, fontWeight: "bold" },
  input: {
    marginBottom: 10,
    backgroundColor: "transparent",
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 20,
    borderRadius: 16,
  },
});

export default AdminDashboardScreen;
