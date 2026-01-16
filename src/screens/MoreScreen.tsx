import React from 'react';
import { StyleSheet, View, ScrollView, Alert } from 'react-native';
import { List, Divider, Surface, useTheme } from 'react-native-paper';
import { Store, Layers, PackagePlus, LogOut, History } from 'lucide-react-native';
import { authService } from '../services/auth.service';

interface MoreScreenProps {
  navigation: any;
  setUserToken: (token: string | null) => void;
}

const MoreScreen: React.FC<MoreScreenProps> = ({ navigation, setUserToken }) => {
  const theme = useTheme();
  
  const handleLogout = () => {
    Alert.alert('Chiqish', 'Tizimdan chiqmoqchimisiz?', [
      { text: 'Bekor qilish', style: 'cancel' },
      { text: 'Chiqish', onPress: async () => {
          await authService.logout();
          setUserToken(null);
        }, style: 'destructive' }
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Surface style={styles.surfaceContainer} elevation={1}>
        <View style={styles.surfaceContent}>
          <List.Section>
            <List.Subheader>Boshqaruv</List.Subheader>
            <List.Item
              title="Do'konlar"
              description="Do'konlarni boshqarish"
              left={() => <View style={styles.icon}><Store color={theme.colors.primary} size={24} /></View>}
              onPress={() => navigation.navigate('Shops')}
            />
            <Divider />
            <List.Item
              title="Kategoriyalar"
              description="Mahsulot kategoriyalari"
              left={() => <View style={styles.icon}><Layers color={theme.colors.primary} size={24} /></View>}
              onPress={() => navigation.navigate('Categories')}
            />
            <Divider />
            <List.Item
              title="Ombor boshqaruvi"
              description="Partiya qabul qilish"
              left={() => <View style={styles.icon}><PackagePlus color={theme.colors.primary} size={24} /></View>}
              onPress={() => navigation.navigate('Stock')}
            />
            <Divider />
            <List.Item
              title="Sotuvlar tarixi"
              description="Barcha amallar ro'yxati"
              left={() => <View style={styles.icon}><History color={theme.colors.primary} size={24} /></View>}
              onPress={() => navigation.navigate('SalesHistory')}
            />
          </List.Section>

          <List.Section>
            <List.Subheader>Hisob</List.Subheader>
            <List.Item
              title="Chiqish"
              left={() => <View style={styles.icon}><LogOut color={theme.colors.error} size={24} /></View>}
              onPress={handleLogout}
              titleStyle={{ color: theme.colors.error }}
            />
          </List.Section>
        </View>
      </Surface>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  surfaceContainer: { margin: 16, borderRadius: 12 },
  surfaceContent: { borderRadius: 12, overflow: 'hidden' },
  icon: { justifyContent: 'center', alignItems: 'center', width: 40, height: 40 }
});

export default MoreScreen;
