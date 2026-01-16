import React, { useState, useEffect } from "react";
import { useColorScheme, View, ActivityIndicator } from "react-native";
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

const Stack = createStackNavigator();

import AdminDashboardScreen from "./src/screens/AdminDashboardScreen";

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
      setUserToken(null);
      setUserRole(null);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const checkToken = async () => {
    try {
      const token = await authService.getToken();
      const user = await authService.getUser();
      console.log("Initial token check:", token ? "Token exists" : "No token");
      setUserToken(token);
      if (user) {
        setUserRole(user.role);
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
      userToken ? "Logged In" : "Logged Out"
    );
  }, [userToken]);

  const handleSetUserToken = async (token: string | null) => {
    setUserToken(token);
    if (token) {
      const user = await authService.getUser();
      setUserRole(user?.role || null);
    } else {
      setUserRole(null);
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
            </Stack.Navigator>
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
