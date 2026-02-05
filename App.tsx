import React, { useState, useEffect } from "react";
import {
  useColorScheme,
  View,
  ActivityIndicator,
  Platform,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { Provider as PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Themes from "./src/theme";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import { authService } from "./src/services/auth.service";
import { DeviceEventEmitter } from "react-native";
import * as NavigationBar from "expo-navigation-bar";
import * as SystemUI from "expo-system-ui";
import { StatusBar } from "expo-status-bar";

const Stack = createStackNavigator();

import AdminDashboardScreen from "./src/screens/AdminDashboardScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";
import { notificationService } from "./src/services/notification.service";
import { AppState } from "react-native";

// ... existing imports

export default function App() {
  const colorScheme = useColorScheme();

  // Debug logging
  console.log("Themes available:", Object.keys(Themes));

  const paperTheme =
    colorScheme === "dark" ? Themes.AppDarkTheme : Themes.AppLightTheme;
  const navigationTheme =
    colorScheme === "dark"
      ? Themes.AppNavigationDarkTheme
      : Themes.AppNavigationLightTheme;

  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    checkToken();

    const subscription = DeviceEventEmitter.addListener("unauthorized", () => {
      console.log("Unauthorized event received, clearing token");
      handleSetUserToken(null);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        if (nextAppState === "active" && userToken) {
          console.log("App active, checking low stock...");
          notificationService.checkAndNotifyLowStock();
        }
      },
    );

    return () => {
      appStateSubscription.remove();
    };
  }, [userToken]);

  const checkToken = async () => {
    try {
      let token = await authService.getToken();

      if (token) {
        console.log("Token found, attempting refresh...");
        try {
          const content = await authService.refreshToken();
          if (content?.access_token) {
            token = content.access_token;
            console.log("Token refreshed successfully");
          }
        } catch (refreshError) {
          console.log("Token refresh failed:", refreshError);
          // If refresh fails (401), allow interceptor to handle logout or just continue with old token 
          // to let the first API call fail normally. 
          // Ideally, if refresh fails with 401, we should probably clear session immediately.
          // But existing logic sends 'unauthorized' event anyway.
        }
      }

      const user = await authService.getUser();
      console.log("Initial token check:", token ? "Token exists (refreshed)" : "No token");
      setUserToken(token);
      if (user) {
        setUserRole(user.role);
        // Initial check on load
        notificationService.checkAndNotifyLowStock();
      }
    } catch (e) {
      console.error("Token check error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log(
      "Current userToken state:",
      userToken ? "Logged In" : "Logged Out",
    );
  }, [userToken]);

  useEffect(() => {
    const configureSystemUI = async () => {
      // Set root view background color to match app background
      // This handles "side bars" or gaps in safe areas
      if (paperTheme?.colors?.background) {
        await SystemUI.setBackgroundColorAsync(paperTheme.colors.background);
      }

      // Configure Android Bottom Navigation Bar
      if (Platform.OS === "android") {
        // Set bottom bar color to match the tab bar or surface
        // Use elevation overlay or surface color for consistency
        const bottomBarColor = paperTheme?.colors?.surface || "#ffffff";
        await NavigationBar.setBackgroundColorAsync(bottomBarColor);

        // Icon colors (light/dark)
        const isDark = colorScheme === "dark";
        await NavigationBar.setButtonStyleAsync(isDark ? "light" : "dark");
      }
    };

    configureSystemUI();
  }, [paperTheme, colorScheme]);

  const handleSetUserToken = async (token: string | null) => {
    setUserToken(token);
    if (token) {
      const user = await authService.getUser();
      setUserRole(user?.role || null);
      notificationService.checkAndNotifyLowStock();
    } else {
      setUserRole(null);
      await authService.logout();
    }
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: paperTheme?.colors?.background || "#fff",
        }}
      >
        <ActivityIndicator
          size="large"
          color={paperTheme?.colors?.primary || "#6200ee"}
        />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={paperTheme}>
          <StatusBar
            style={colorScheme === "dark" ? "light" : "dark"}
            backgroundColor={paperTheme?.colors?.background}
          />
          <NavigationContainer theme={navigationTheme}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {userToken == null ? (
                <Stack.Screen name="Login">
                  {(props) => (
                    <LoginScreen {...props} setUserToken={handleSetUserToken} />
                  )}
                </Stack.Screen>
              ) : userRole === "ADMIN" ? (
                <Stack.Screen name="AdminDashboard">
                  {(props) => (
                    <AdminDashboardScreen
                      {...props}
                      setUserToken={handleSetUserToken}
                    />
                  )}
                </Stack.Screen>
              ) : (
                <Stack.Screen name="Home">
                  {(props) => (
                    <HomeScreen {...props} setUserToken={handleSetUserToken} />
                  )}
                </Stack.Screen>
              )}
              <Stack.Screen
                name="Notifications"
                component={NotificationsScreen}
                options={{ title: "Bildirishnomalar", header: () => null }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
