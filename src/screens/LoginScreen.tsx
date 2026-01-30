import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { TextInput, Button, Text, Surface, useTheme } from "react-native-paper";
import { authService } from "../services/auth.service";
import { KeyboardAvoidingView, ScrollView, Platform } from "react-native";

interface LoginScreenProps {
  // ... existing interface ...
  setUserToken: (token: string | null) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ setUserToken }) => {
  /* ... inside LoginScreen component ... */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const theme = useTheme();

  const handleAuth = async () => {
    if (!email || !password || (!isLogin && (!name || !shopName))) {
      setError("Iltimos, barcha maydonlarni to'ldiring");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        console.log("Attempting login for:", email);
        const data = await authService.login(email, password);
        if (data && data.access_token) {
          setUserToken(data.access_token);
        } else {
          setError(data.message || "Kirishda xatolik");
        }
      } else {
        console.log("Attempting registration for:", email);
        await authService.register({ email, password, name, shopName });
        // Auto-login after register
        const data = await authService.login(email, password);
        if (data && data.access_token) {
          setUserToken(data.access_token);
        }
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message || "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        centerContent={true}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerContainer}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: theme.colors.primary + "15" },
            ]}
          >
            <View
              style={[
                styles.innerIcon,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text
                style={{ color: "white", fontSize: 24, fontWeight: "bold" }}
              >
                S
              </Text>
            </View>
          </View>
          <Text
            variant="headlineMedium"
            style={[styles.title, { color: theme.colors.onSurface }]}
          >
            {isLogin ? "Xush kelibsiz" : "Ro'yxatdan o'tish"}
          </Text>
          <Text
            variant="bodyLarge"
            style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}
          >
            {isLogin
              ? "Tizimga kirish uchun ma'lumotlarni kiriting"
              : "Yangi hisob yaratish uchun to'ldiring"}
          </Text>
        </View>

        <Surface
          style={[
            styles.surface,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
              borderWidth: 1,
            },
          ]}
          elevation={0}
        >
          {error ? (
            <Surface
              style={[
                styles.errorContainer,
                { backgroundColor: theme.colors.error + "10" },
              ]}
              elevation={0}
            >
              <Text style={[styles.error, { color: theme.colors.error }]}>
                {error}
              </Text>
            </Surface>
          ) : null}

          {!isLogin && (
            <>
              <TextInput
                label="Ism"
                placeholder="Ismingiz"
                value={name}
                onChangeText={setName}
                mode="outlined"
                outlineStyle={styles.inputOutline}
                style={styles.input}
                left={
                  <TextInput.Icon
                    icon="account-outline"
                    color={theme.colors.onSurfaceVariant}
                  />
                }
              />
              <TextInput
                label="Do'kon nomi"
                placeholder="Do'koningiz nomi"
                value={shopName}
                onChangeText={setShopName}
                mode="outlined"
                outlineStyle={styles.inputOutline}
                style={styles.input}
                left={
                  <TextInput.Icon
                    icon="store-outline"
                    color={theme.colors.onSurfaceVariant}
                  />
                }
              />
            </>
          )}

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
            left={
              <TextInput.Icon
                icon="email-outline"
                color={theme.colors.onSurfaceVariant}
              />
            }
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
            left={
              <TextInput.Icon
                icon="lock-outline"
                color={theme.colors.onSurfaceVariant}
              />
            }
          />

          <Button
            mode="contained"
            onPress={handleAuth}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            {isLogin ? "Kirish" : "Ro'yxatdan o'tish"}
          </Button>

          {/* <Button
            onPress={() => setIsLogin(!isLogin)}
            style={{ marginTop: 16 }}
          >
            {isLogin
              ? "Hisobingiz yo'qmi? Ro'yxatdan o'tish"
              : "Hisobingiz bormi? Kirish"}
          </Button>  */}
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
    padding: 20,
    justifyContent: "center",
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  innerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  surface: {
    padding: 20,
    borderRadius: 24,
    maxWidth: 450,
    width: "100%",
    alignSelf: "center",
    // border width handled in inline style to dynamic theme
  },
  title: {
    fontWeight: "900",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    marginBottom: 16,
    backgroundColor: "transparent",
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
    fontWeight: "bold",
  },
  errorContainer: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  error: {
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
});

export default LoginScreen;
