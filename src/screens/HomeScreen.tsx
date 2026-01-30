import React from "react";
import { useTheme } from "react-native-paper";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Banknote,
  MoreHorizontal,
  Layers,
} from "lucide-react-native";

import DashboardScreen from "./DashboardScreen";
import ProductsScreen from "./ProductsScreen";
import SalesScreen from "./SalesScreen";
import DebtsScreen from "./DebtsScreen";
import MoreScreen from "./MoreScreen";

import CategoriesScreen from "./CategoriesScreen";
import StockManagementScreen from "./StockManagementScreen";
import SalesHistoryScreen from "./SalesHistoryScreen";
import NotificationsScreen from "./NotificationsScreen";
import LowStockScreen from "./LowStockScreen";
import TopSellingScreen from "./TopSellingScreen";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

interface NavigationProps {
  setUserToken: (token: string | null) => void;
}

const MoreStack: React.FC<NavigationProps> = ({ setUserToken }) => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MoreMain" options={{ title: "Yana" }}>
      {(props) => <MoreScreen {...props} setUserToken={setUserToken} />}
    </Stack.Screen>
    <Stack.Screen
      name="Categories"
      component={CategoriesScreen}
      options={{ title: "Kategoriyalar" }}
    />
    <Stack.Screen
      name="CategoryProducts"
      component={ProductsScreen}
      options={({ route }: any) => ({
        title: route.params?.categoryName || "Mahsulotlar",
      })}
    />
    <Stack.Screen
      name="Stock"
      component={StockManagementScreen}
      options={{ title: "Ombor boshqaruvi" }}
    />
    <Stack.Screen
      name="SalesHistory"
      component={SalesHistoryScreen}
      options={{ title: "Sotuvlar tarixi" }}
    />
    <Stack.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{ title: "Bildirishnomalar" }}
    />
    <Stack.Screen
      name="LowStock"
      component={LowStockScreen}
      options={{ title: "Kam qolganlar" }}
    />
    <Stack.Screen
      name="TopSelling"
      component={TopSellingScreen}
      options={{ title: "Eng ko'p sotilganlar" }}
    />
  </Stack.Navigator>
);

const CategoriesStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen
      name="CategoriesMain"
      component={CategoriesScreen}
      options={{ title: "Kategoriyalar" }}
    />
    <Stack.Screen
      name="CategoryProducts"
      component={ProductsScreen}
      options={({ route }: any) => ({
        title: route.params?.categoryName || "Mahsulotlar",
      })}
    />
    <Stack.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{ title: "Bildirishnomalar" }}
    />
  </Stack.Navigator>
);

const HomeScreen: React.FC<NavigationProps> = ({ setUserToken }) => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          if (route.name === "Bosh sahifa")
            return <LayoutDashboard color={color} size={size} />;
          if (route.name === "Kategoriyalar")
            return <Layers color={color} size={size} />;
          if (route.name === "Kassa")
            return <ShoppingCart color={color} size={size} />;
          if (route.name === "Qarzlar")
            return <Banknote color={color} size={size} />;
          if (route.name === "Yana")
            return <MoreHorizontal color={color} size={size} />;
          return null;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        headerShown: false, // Stack handles header for Categories
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outlineVariant,
        },
      })}
    >
      <Tab.Screen name="Bosh sahifa" component={DashboardScreen} />
      <Tab.Screen name="Kategoriyalar" component={CategoriesStack} />
      <Tab.Screen name="Kassa" component={SalesScreen} />
      <Tab.Screen name="Qarzlar" component={DebtsScreen} />
      <Tab.Screen name="Yana">
        {(props) => <MoreStack {...props} setUserToken={setUserToken} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default HomeScreen;
