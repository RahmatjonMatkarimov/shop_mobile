import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, Alert, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { Text, Card, FAB, Portal, Modal, TextInput, Button, IconButton, useTheme } from 'react-native-paper';
import { shopService } from '../services/shop.service';
import { Shop } from '../types';

const ShopsScreen = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const theme = useTheme();

  const fetchShops = async () => {
    try {
      const data = await shopService.getShops();
      setShops(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  const handleSave = async () => {
    if (!form.name) return;
    try {
      if (editId) {
        await shopService.updateShop(editId, form);
      } else {
        await shopService.createShop(form);
      }
      setModalVisible(false);
      fetchShops();
    } catch (error) {
      Alert.alert('Xatolik', 'Do\'konni saqlashda xatolik yuz berdi');
    }
  };

  const openEdit = (shop: Shop) => {
    setEditId(shop.id);
    setForm({ name: shop.name, description: shop.description || '' });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Alert.alert('O\'chirish', 'Ishonchingiz komilmi?', [
      { text: 'Bekor qilish', style: 'cancel' },
      { text: 'O\'chirish', onPress: async () => {
          await shopService.deleteShop(id);
          fetchShops();
        }, style: 'destructive' }
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading ? <ActivityIndicator size="large" style={styles.loader} /> : (
        <FlatList
          data={shops}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <Card.Title 
                title={item.name} 
                titleVariant="titleMedium"
                subtitle={item.description}
                right={(props) => (
                  <View style={styles.cardActions}>
                    <IconButton {...props} icon="pencil" size={20} onPress={() => openEdit(item)} />
                    <IconButton {...props} icon="delete" size={20} onPress={() => handleDelete(item.id)} />
                  </View>
                )}
              />
            </Card>
          )}
        />
      )}

      <Portal>
        <Modal 
          visible={modalVisible} 
          onDismiss={() => setModalVisible(false)} 
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView>
              <Text variant="titleLarge" style={styles.modalTitle}>{editId ? 'Do\'konni tahrirlash' : 'Yangi do\'kon'}</Text>
              <TextInput label="Nomi" value={form.name} onChangeText={t => setForm({...form, name: t})} style={styles.input} mode="outlined" />
              <TextInput label="Tavsif" value={form.description} onChangeText={t => setForm({...form, description: t})} style={styles.input} multiline mode="outlined" />
              <Button mode="contained" onPress={handleSave} style={styles.saveBtn} contentStyle={{ height: 45 }}>Saqlash</Button>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      </Portal>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => {
          setEditId(null);
          setForm({ name: '', description: '' });
          setModalVisible(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 80 },
  card: { marginBottom: 12 },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0 },
  modal: { padding: 20, margin: 20, borderRadius: 12, maxHeight: '85%' },
  modalTitle: { marginBottom: 16, textAlign: 'center', fontWeight: 'bold' },
  input: { marginBottom: 12 },
  saveBtn: { marginTop: 8, borderRadius: 8 },
  loader: { marginTop: 50 },
  cardActions: { flexDirection: 'row', alignItems: 'center', paddingRight: 4 },
});

export default ShopsScreen;
