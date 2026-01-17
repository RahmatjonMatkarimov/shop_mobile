import { MD3LightTheme, MD3DarkTheme, adaptNavigationTheme } from 'react-native-paper';
import { 
  DefaultTheme as NavigationDefaultTheme, 
  DarkTheme as NavigationDarkTheme 
} from '@react-navigation/native';

const { LightTheme: NavLightTheme, DarkTheme: NavDarkTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  reactNavigationDark: NavigationDarkTheme,
});

export const CustomColors = {
  light: {
    success: '#10b981', // Emerald 500
    warning: '#f59e0b', // Amber 500
    info: '#3b82f6',    // Blue 500
  },
  dark: {
    success: '#34d399', // Emerald 400 - Lighter for dark mode
    warning: '#fbbf24', // Amber 400 - Lighter for dark mode
    info: '#60a5fa',    // Blue 400
  }
};

export const AppDarkTheme = {
  ...MD3DarkTheme,
  version: 3 as const,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#818cf8', // Indigo 400 - Softer for dark mode
    onPrimary: '#1e1b4b', // Indigo 950
    primaryContainer: '#312e81', // Indigo 900
    onPrimaryContainer: '#e0e7ff', // Indigo 100
    secondary: '#a78bfa', // Violet 400
    onSecondary: '#2e1065', // Violet 950
    secondaryContainer: '#4c1d95', // Violet 900
    onSecondaryContainer: '#ede9fe', // Violet 100
    background: '#0f172a', // Slate 900
    onBackground: '#f8fafc', // Slate 50 - High contrast text
    surface: '#1e293b', // Slate 800
    surfaceVariant: '#334155', // Slate 700
    onSurface: '#f8fafc', // Slate 50
    onSurfaceVariant: '#cbd5e1', // Slate 300 - Improved readability
    error: '#f43f5e', // Rose 500
    onError: '#881337', // Rose 900
    errorContainer: '#881337', // Rose 900
    onErrorContainer: '#fecdd3', // Rose 200
    outline: '#94a3b8', // Slate 400
    outlineVariant: '#475569', // Slate 600
  },
};

export const AppLightTheme = {
  ...MD3LightTheme,
  version: 3 as const,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#4f46e5', // Indigo 600 - Sharp, professional
    onPrimary: '#ffffff',
    primaryContainer: '#e0e7ff', // Indigo 100 - Very light for minimalist accents
    onPrimaryContainer: '#312e81', // Indigo 900
    secondary: '#64748b', // Slate 500 - Neutral secondary for minimalism
    onSecondary: '#ffffff',
    secondaryContainer: '#f1f5f9', // Slate 100
    onSecondaryContainer: '#0f172a', // Slate 900
    background: '#f8fafc', // Slate 50 - Very clean off-white
    onBackground: '#0f172a', // Slate 900 - High contrast text
    surface: '#ffffff', // Pure white cards
    surfaceVariant: '#f1f5f9', // Slate 100 - Subtle backgrounds
    onSurface: '#0f172a', // Slate 900 - High contrast text
    onSurfaceVariant: '#64748b', // Slate 500 - De-emphasized text
    error: '#ef4444', // Red 500
    onError: '#ffffff',
    errorContainer: '#fee2e2', // Red 100
    onErrorContainer: '#991b1b', // Red 800
    outline: '#cbd5e1', // Slate 300 - Very subtle borders
    outlineVariant: '#e2e8f0', // Slate 200
  },
};

export const AppNavigationLightTheme = NavLightTheme;
export const AppNavigationDarkTheme = NavDarkTheme;
