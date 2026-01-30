import React from "react";
import { StyleSheet, View, ScrollView, Alert, Platform } from "react-native";
import {
  List,
  Divider,
  Surface,
  useTheme,
  Text,
  Avatar,
  Switch,
} from "react-native-paper";
import { CustomColors } from "../theme";
import {
  Store,
  Layers,
  Package,
  LogOut,
  History,
  Settings,
  User,
  ChevronRight,
  CreditCard,
  FileText,
  AlertTriangle,
  TrendingUp,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { authService } from "../services/auth.service";

interface MoreScreenProps {
  navigation: any;
  setUserToken: (token: string | null) => void;
}

const MoreScreen: React.FC<MoreScreenProps> = ({
  navigation,
  setUserToken,
}) => {
  const theme = useTheme();
  const colors = CustomColors[theme.dark ? "dark" : "light"];

  const handleLogout = () => {
    Alert.alert("Chiqish", "Tizimdan chiqmoqchimisiz?", [
      { text: "Bekor qilish", style: "cancel" },
      {
        text: "Chiqish",
        onPress: async () => {
          await authService.logout();
          setUserToken(null);
        },
        style: "destructive",
      },
    ]);
  };

  const menuItems = [
    {
      title: "Savdo tarixi",
      subtitle: "Barcha savdolar ro'yxati",
      icon: History,
      route: "SalesHistory",
      color: theme.colors.primary,
    },
    {
      title: "Kam qolganlar",
      subtitle: "Tugayotgan mahsulotlar",
      icon: AlertTriangle,
      route: "LowStock",
      color: theme.colors.error,
    },
    {
      title: "Eng ko'p sotilganlar",
      subtitle: "Sotuvlar reytingi",
      icon: TrendingUp,
      route: "TopSelling",
      color: theme.colors.primary,
    },
    {
      title: "Kategoriyalar",
      subtitle: "Mahsulot kategoriyalari",
      icon: Layers,
      route: "Categories",
      color: colors.warning,
    },
    {
      title: "Omborxona",
      subtitle: "Mahsulotlar qoldig'i",
      icon: Package,
      route: "Stock",
      color: colors.success,
    },
  ];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="headlineMedium" style={styles.headerTitle}>
          Boshqaruv
        </Text>

        <Surface
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
          elevation={0}
        >
          {menuItems.map((item, index) => (
            <React.Fragment key={item.title}>
              <List.Item
                title={item.title}
                description={item.subtitle}
                left={(props) => (
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: theme.colors.surfaceVariant },
                    ]}
                  >
                    <item.icon size={24} color={item.color} />
                  </View>
                )}
                right={(props) => (
                  <ChevronRight
                    size={20}
                    color={theme.colors.onSurfaceVariant}
                    style={{ alignSelf: "center", marginRight: 8 }}
                  />
                )}
                onPress={() => navigation.navigate(item.route)}
                titleStyle={{ fontWeight: "700" }}
                style={styles.listItem}
              />
              {index < menuItems.length - 1 && (
                <Divider style={styles.divider} />
              )}
            </React.Fragment>
          ))}
        </Surface>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Tizim
        </Text>

        <Surface
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
          elevation={0}
        >
          {/* <List.Item
            title="Sozlamalar"
            left={() => (
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              >
                <Settings size={24} color={theme.colors.onSurface} />
              </View>
            )}
            right={() => (
              <ChevronRight
                size={20}
                color={theme.colors.onSurfaceVariant}
                style={{ alignSelf: "center", marginRight: 8 }}
              />
            )}
            style={styles.listItem}
          />
          <Divider style={styles.divider} /> */}
          <List.Item
            title="Chiqish"
            titleStyle={{ color: theme.colors.error, fontWeight: "700" }}
            left={() => (
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: theme.colors.errorContainer },
                ]}
              >
                <LogOut size={24} color={theme.colors.error} />
              </View>
            )}
            onPress={handleLogout}
            style={styles.listItem}
          />
        </Surface>

        <View style={styles.versionContainer}>
          <Text variant="bodySmall" style={{ color: theme.colors.outline }}>
            Versiya 1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  headerTitle: {
    fontWeight: "800",
    marginBottom: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 12,
    marginLeft: 4,
    opacity: 0.7,
  },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
  },
  listItem: {
    paddingVertical: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
    marginRight: 8,
  },
  divider: {
    marginLeft: 72,
  },
  versionContainer: {
    alignItems: "center",
    marginTop: 32,
  },
});

export default MoreScreen;
