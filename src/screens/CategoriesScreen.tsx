import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, Alert, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { Text, Card, FAB, Portal, Modal, TextInput, Button, IconButton, Menu, useTheme } from 'react-native-paper';
import { categoryService } from '../services/category.service';
import { shopService } from '../services/shop.service';
import { Category, Shop } from '../types';

const CategoriesScreen = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', shopId: 0 });
  const [shopMenuVisible, setShopMenuVisible] = useState(false);
  const theme = useTheme();

  const fetchData = async () => {
    try {
      const [cats, shps] = await Promise.all([categoryService.getCategories(), shopService.getShops()]);
      setCategories(cats);
      setShops(shps);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!form.name || !form.shopId) return;
    try {
      if (editId) {
        await categoryService.updateCategory(editId, form);
      } else {
        await categoryService.createCategory(form);
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      Alert.alert('Xatolik', 'Kategoriyani saqlashda xatolik yuz berdi');
    }
  };

  const openEdit = (cat: Category) => {
    setEditId(cat.id);
    setForm({ name: cat.name, shopId: cat.shopId });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Alert.alert('O\'chirish', 'Ishonchingiz komilmi?', [
      { text: 'Bekor qilish', style: 'cancel' },
      { text: 'O\'chirish', onPress: async () => {
          await categoryService.deleteCategory(id);
          fetchData();
        }, style: 'destructive' }
    ]);
  };

  const selectedShopName = shops.find(s => s.id === form.shopId)?.name || 'Do\'konni tanlang';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading ? <ActivityIndicator size="large" style={styles.loader} /> : (
        <FlatList
          data={categories}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <Card.Title 
                title={item.name} 
                titleVariant="titleMedium"
                subtitle={`Do'kon: ${item.shop?.name || 'N/A'}`}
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
              <Text variant="titleLarge" style={styles.modalTitle}>{editId ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'}</Text>
              <TextInput label="Kategoriya nomi" value={form.name} onChangeText={t => setForm({...form, name: t})} style={styles.input} mode="outlined" />
              
              <Text variant="labelLarge" style={styles.label}>Do'kon *</Text>
              <Menu
                visible={shopMenuVisible}
                onDismiss={() => setShopMenuVisible(false)}
                anchor={<Button mode="outlined" onPress={() => setShopMenuVisible(true)} style={styles.menuAnchor}>{selectedShopName}</Button>}
              >
                {shops.map(shop => (
                  <Menu.Item key={shop.id} onPress={() => { setForm({...form, shopId: shop.id}); setShopMenuVisible(false); }} title={shop.name} />
                ))}
              </Menu>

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
          setForm({ name: '', shopId: shops[0]?.id || 0 });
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
  label: { marginBottom: 4, marginTop: 8 },
  saveBtn: { marginTop: 16, borderRadius: 8 },
  menuAnchor: { marginBottom: 12 },
  loader: { marginTop: 50 },
  cardActions: { flexDirection: 'row', alignItems: 'center', paddingRight: 4 },
});

export default CategoriesScreen;
