import React, { useState, useEffect } from 'react';
import { StyleSheet, FlatList, View, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Searchbar, FAB, Text, Card, Portal, Modal, TextInput, Button, IconButton, Menu, useTheme } from 'react-native-paper';
import { productService } from '../services/product.service';
import { shopService } from '../services/shop.service';
import { categoryService } from '../services/category.service';
import { Product, Shop, Category } from '../types';
import BarcodeScannerModal from '../components/BarcodeScannerModal';

const ProductsScreen = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  // CRUD State
  const [modalVisible, setModalVisible] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '',
    price: '',
    costPrice: '',
    barcode: '',
    quantity: '0',
    shopId: 0,
    categoryId: 0
  });

  const [shopMenuVisible, setShopMenuVisible] = useState(false);
  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);

  const fetchData = async () => {
    try {
      const [p, s, c] = await Promise.all([
        productService.getProducts(),
        shopService.getShops(),
        categoryService.getCategories()
      ]);
      setProducts(p);
      setShops(s);
      setCategories(c);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!form.name || !form.price || !form.shopId) {
      Alert.alert('Xatolik', 'Iltimos, majburiy maydonlarni to\'ldiring (Nomi, Narxi, Do\'kon)');
      return;
    }
    const payload: any = {
      name: form.name,
      price: parseFloat(form.price),
      costPrice: form.costPrice ? parseFloat(form.costPrice) : undefined,
      quantity: parseInt(form.quantity),
      shopId: form.shopId,
      categoryId: form.categoryId || undefined,
      barcode: form.barcode || undefined
    };

    try {
      if (editId) {
        await productService.updateProduct(editId, payload);
      } else {
        await productService.createProduct(payload);
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      Alert.alert('Xatolik', 'Mahsulotni saqlashda xatolik yuz berdi');
    }
  };

  const openEdit = (p: Product) => {
    setEditId(p.id);
    setForm({
      name: p.name,
      price: p.price.toString(),
      costPrice: p.costPrice?.toString() || '',
      barcode: p.barcode || '',
      quantity: p.quantity.toString(),
      shopId: p.shopId,
      categoryId: p.categoryId || 0
    });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Alert.alert('O\'chirish', 'Ishonchingiz komilmi?', [
      { text: 'Bekor qilish', style: 'cancel' },
      { text: 'O\'chirish', onPress: async () => {
          await productService.deleteProduct(id);
          fetchData();
        }, style: 'destructive' }
    ]);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode?.includes(searchQuery)
  );

  const selectedShopName = shops.find(s => s.id === form.shopId)?.name || 'Do\'konni tanlang';
  const selectedCatName = categories.find(c => c.id === form.categoryId)?.name || 'Kategoriyani tanlang (ixtiyoriy)';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Searchbar
        placeholder="Mahsulotlarni qidirish"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />

      {loading && !refreshing ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item.id.toString()}
          refreshing={refreshing}
          onRefresh={fetchData}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <Card.Title
                title={item.name}
                titleVariant="titleMedium"
                subtitle={`Miqdor: ${item.quantity} | $${item.price}`}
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
        <Modal visible={modalVisible} onDismiss={() => setModalVisible(false)} contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}>
          <ScrollView>
            <Text variant="titleLarge" style={styles.modalTitle}>{editId ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</Text>
            <TextInput label="Nomi *" value={form.name} onChangeText={t => setForm({...form, name: t})} style={styles.input} mode="outlined" />
            <View style={styles.row}>
              <TextInput label="Narxi *" value={form.price} onChangeText={t => setForm({...form, price: t})} style={[styles.input, {flex: 1, marginRight: 8}]} keyboardType="numeric" mode="outlined" />
              <TextInput label="Tan narxi" value={form.costPrice} onChangeText={t => setForm({...form, costPrice: t})} style={[styles.input, {flex: 1}]} keyboardType="numeric" mode="outlined" />
            </View>
            <TextInput 
              label="Shtrix-kod" 
              value={form.barcode} 
              onChangeText={t => setForm({...form, barcode: t})} 
              style={styles.input} 
              mode="outlined"
              right={<TextInput.Icon icon="camera" onPress={() => setScannerVisible(true)} />}
            />
            <TextInput label="Boshlang'ich miqdor" value={form.quantity} onChangeText={t => setForm({...form, quantity: t})} style={styles.input} keyboardType="numeric" disabled={!!editId} mode="outlined" />
            
            <Text variant="labelLarge" style={styles.label}>Do'kon *</Text>
            <Menu
              visible={shopMenuVisible}
              onDismiss={() => setShopMenuVisible(false)}
              anchor={<Button mode="outlined" onPress={() => setShopMenuVisible(true)} style={styles.menuAnchor}>{selectedShopName}</Button>}
            >
              {shops.map(s => <Menu.Item key={s.id} onPress={() => { setForm({...form, shopId: s.id}); setShopMenuVisible(false); }} title={s.name} />)}
            </Menu>

            <Text variant="labelLarge" style={styles.label}>Kategoriya</Text>
            <Menu
              visible={categoryMenuVisible}
              onDismiss={() => setCategoryMenuVisible(false)}
              anchor={<Button mode="outlined" onPress={() => setCategoryMenuVisible(true)} style={styles.menuAnchor}>{selectedCatName}</Button>}
            >
              {categories.map(c => <Menu.Item key={c.id} onPress={() => { setForm({...form, categoryId: c.id}); setCategoryMenuVisible(false); }} title={`${c.name} (${c.shop?.name})`} />)}
            </Menu>

            <Button mode="contained" onPress={handleSave} style={styles.saveBtn}>Mahsulotni saqlash</Button>
          </ScrollView>
        </Modal>

        <BarcodeScannerModal
          visible={scannerVisible}
          onClose={() => setScannerVisible(false)}
          onScan={(data) => setForm({...form, barcode: data})}
        />
      </Portal>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => {
          setEditId(null);
          setForm({ name: '', price: '', costPrice: '', barcode: '', quantity: '0', shopId: shops[0]?.id || 0, categoryId: 0 });
          setModalVisible(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchbar: { margin: 16, elevation: 2 },
  list: { padding: 16, paddingBottom: 80 },
  card: { marginBottom: 12 },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0 },
  modal: { padding: 20, margin: 20, borderRadius: 12, maxHeight: '80%' },
  modalTitle: { marginBottom: 16, textAlign: 'center', fontWeight: 'bold' },
  input: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 8 },
  label: { marginBottom: 4, marginTop: 8 },
  menuAnchor: { marginBottom: 12 },
  saveBtn: { marginTop: 16 },
  loader: { marginTop: 50 },
  cardActions: { flexDirection: 'row', alignItems: 'center', paddingRight: 4 },
});

export default ProductsScreen;
