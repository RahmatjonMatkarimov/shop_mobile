import React, { useState, useEffect } from 'react';
import { useColorScheme, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Themes from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import { authService } from './src/services/auth.service';
import { DeviceEventEmitter } from 'react-native';

const Stack = createStackNavigator();

export default function App() {
  const colorScheme = useColorScheme();
  
  // Debug logging
  console.log('Themes available:', Object.keys(Themes));
  
  const paperTheme = colorScheme === 'dark' ? Themes.AppDarkTheme : Themes.AppLightTheme;
  const navigationTheme = colorScheme === 'dark' ? Themes.AppNavigationDarkTheme : Themes.AppNavigationLightTheme;
  
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState<string | null>(null);

  useEffect(() => {
    checkToken();
    
    const subscription = DeviceEventEmitter.addListener('unauthorized', () => {
      console.log('Unauthorized event received, clearing token');
      setUserToken(null);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const checkToken = async () => {
    try {
      const token = await authService.getToken();
      console.log('Initial token check:', token ? 'Token exists' : 'No token');
      setUserToken(token);
    } catch (e) {
      console.error('Token check error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log('Current userToken state:', userToken ? 'Logged In' : 'Logged Out');
  }, [userToken]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: paperTheme?.colors?.background || '#fff' }}>
        <ActivityIndicator size="large" color={paperTheme?.colors?.primary || '#6200ee'} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <NavigationContainer theme={navigationTheme}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {userToken == null ? (
              <Stack.Screen name="Login">
                {(props) => <LoginScreen {...props} setUserToken={setUserToken} />}
              </Stack.Screen>
            ) : (
              <Stack.Screen name="Home">
                {(props) => <HomeScreen {...props} setUserToken={setUserToken} />}
              </Stack.Screen>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
