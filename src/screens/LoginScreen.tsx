import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TextInput, Button, Text, Surface, useTheme } from 'react-native-paper';
import { authService } from '../services/auth.service';
import { KeyboardAvoidingView, ScrollView, Platform } from 'react-native';

interface LoginScreenProps {
// ... existing interface ...
  setUserToken: (token: string | null) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ setUserToken }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const theme = useTheme();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Iltimos, barcha maydonlarni to\'ldiring');
      return;
    }

    setLoading(true);
    setError('');
    console.log('Attempting login for:', email);
    try {
      const data = await authService.login(email, password);
      console.log('Login response data received:', data ? 'Yes' : 'No');
      if (data && data.access_token) {
        console.log('Login successful, setting token...');
        setUserToken(data.access_token);
      } else {
        console.warn('Login responded but no token found in:', data);
        setError('Kirishda xatolik: Serverdan noto\'g\'ri javob');
      }
    } catch (err: any) {
      console.error('Login error caught:', err);
      setError(err.message || 'Kirishda xatolik. Iltimos, ma\'lumotlarni tekshiring.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} centerContent={true} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <View style={[styles.iconContainer, { backgroundColor: theme.colors.primary + '15' }]}>
             <View style={[styles.innerIcon, { backgroundColor: theme.colors.primary }]}>
                <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}>S</Text>
             </View>
          </View>
          <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.onSurface }]}>Xush kelibsiz</Text>
          <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>Tizimga kirish uchun ma'lumotlarni kiriting</Text>
        </View>

        <Surface style={[styles.surface, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant, borderWidth: 1 }]} elevation={0}>
          {error ? (
            <Surface style={[styles.errorContainer, { backgroundColor: theme.colors.error + '10' }]} elevation={0}>
              <Text style={[styles.error, { color: theme.colors.error }]}>{error}</Text>
            </Surface>
          ) : null}

          <TextInput
            label="Email"
            placeholder="email@misol.uz"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            autoCapitalize="none"
            keyboardType="email-address"
            outlineStyle={styles.inputOutline}
            style={styles.input}
            left={<TextInput.Icon icon="email-outline" color={theme.colors.onSurfaceVariant} />}
          />

          <TextInput
            label="Parol"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={true}
            outlineStyle={styles.inputOutline}
            style={styles.input}
            left={<TextInput.Icon icon="lock-outline" color={theme.colors.onSurfaceVariant} />}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            Kirish
          </Button>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  innerIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  surface: {
    padding: 24,
    borderRadius: 32,
    maxWidth: 450,
    width: '100%',
    alignSelf: 'center',
    // border width handled in inline style to dynamic theme
  },
  title: {
    fontWeight: '900',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  inputOutline: {
    borderRadius: 16,
  },
  button: {
    marginTop: 8,
    borderRadius: 16,
  },
  buttonContent: {
    paddingVertical: 10,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  error: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
});

export default LoginScreen;
