import { MD3LightTheme, MD3DarkTheme, adaptNavigationTheme } from 'react-native-paper';
import { 
  DefaultTheme as NavigationDefaultTheme, 
  DarkTheme as NavigationDarkTheme 
} from '@react-navigation/native';

const { LightTheme: NavLightTheme, DarkTheme: NavDarkTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  reactNavigationDark: NavigationDarkTheme,
});

export const AppLightTheme = {
  ...MD3LightTheme,
  version: 3 as const,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#4f46e5', // Indigo 600
    secondary: '#7c3aed', // Violet 600
    background: '#f8fafc', // Slate 50
    surface: '#ffffff',
    error: '#e11d48', // Rose 600
    onSurfaceVariant: '#64748b', // Slate 500
  },
};

export const AppDarkTheme = {
  ...MD3DarkTheme,
  version: 3 as const,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#818cf8', // Indigo 400
    secondary: '#a78bfa', // Violet 400
    background: '#020617', // Slate 950
    surface: '#0f172a', // Slate 900
    error: '#fb7185', // Rose 400
    onSurfaceVariant: '#94a3b8', // Slate 400
  },
};

export const AppNavigationLightTheme = NavLightTheme;
export const AppNavigationDarkTheme = NavDarkTheme;
