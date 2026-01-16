import React, { useState, useCallback } from 'react';
import { StyleSheet, View, FlatList, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Keyboard } from 'react-native';
import { TextInput, Button, Card, Text, IconButton, Divider, Surface, useTheme, List } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { productService } from '../services/product.service';
import { saleService } from '../services/sale.service';
import BarcodeScannerModal from '../components/BarcodeScannerModal';
import { Product } from '../types';
import { Plus, Minus, Trash2, Search, X } from 'lucide-react-native';

const SalesScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const theme = useTheme();

  // Reload products every time screen is focused (Sync with Web/other changes)
  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [])
  );

  const loadProducts = async () => {
    try {
      const data = await productService.getProducts();
      setProducts(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredProducts([]);
    } else {
      const q = query.toLowerCase();
      // Search locally first for speed
      const filtered = products.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.barcode?.includes(query)
      );
      setFilteredProducts(filtered.slice(0, 5));
    }
  };

  const handleScan = (data: string) => {
    setSearchQuery('');
    setFilteredProducts([]);
    addToCartByBarcode(data);
  };

  const addToCartByBarcode = async (barcode: string) => {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return;
    
    setLoading(true);
    try {
      const product = await productService.getProductByBarcode(cleanBarcode);
      if (product) {
        addItemToCart(product);
      } else {
        // Local fallback
        const local = products.find(p => p.barcode === cleanBarcode || p.boxBarcode === cleanBarcode);
        if (local) {
          addItemToCart(local);
        } else {
          Alert.alert('Topilmadi', `Shtrix-kod: ${cleanBarcode}`);
        }
      }
    } catch (error) {
      const local = products.find(p => p.barcode === cleanBarcode || p.boxBarcode === cleanBarcode);
      if (local) {
        addItemToCart(local);
      } else {
        Alert.alert('Xatolik', 'Mahsulot qidirishda xatolik yuz berdi');
      }
    } finally {
      setLoading(false);
    }
  };

  const addItemToCart = (product: Product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setSearchQuery('');
    setFilteredProducts([]);
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const removeItem = (id: number) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      await saleService.createSale({
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        totalAmount: total,
        shopId: cart[0].shopId
      });
      Alert.alert('Muvaffaqiyatli', 'Sotuv amalga oshirildi');
      setCart([]);
      loadProducts(); // Fresh stock
    } catch (error: any) {
      console.error('Checkout error:', error);
      const message = typeof error === 'string' ? error : (error.message || 'Sotuvda xatolik yuz berdi');
      Alert.alert('Xatolik', message);
    }
  };

  return (
    <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Card style={styles.inputCard}>
            <Card.Content style={{ paddingBottom: 0 }}>
            <View style={styles.row}>
                <TextInput
                label="Qidirish (Nomi yoki Barcode)"
                value={searchQuery}
                onChangeText={handleSearch}
                mode="outlined"
                style={styles.input}
                left={<TextInput.Icon icon={() => <Search size={20} color={theme.colors.onSurfaceVariant} />} />}
                right={
                    searchQuery ? 
                    <TextInput.Icon icon={() => <X size={20} color={theme.colors.onSurfaceVariant} />} onPress={() => {setSearchQuery(''); setFilteredProducts([]);}} /> :
                    <TextInput.Icon icon="camera" onPress={() => { Keyboard.dismiss(); setScannerVisible(true); }} />
                }
                />
            </View>
            
            {filteredProducts.length > 0 && (
                <Surface style={styles.suggestions} elevation={2}>
                {filteredProducts.map((p) => (
                    <List.Item
                    key={p.id}
                    title={p.name}
                    description={`$${p.price} | Omborda: ${p.quantity}`}
                    onPress={() => addItemToCart(p)}
                    right={props => <List.Icon {...props} icon="plus" />}
                    style={styles.suggestionItem}
                    />
                ))}
                </Surface>
            )}
            </Card.Content>
        </Card>

        <FlatList
            data={cart}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
            <View style={styles.cartItem}>
                <View style={styles.itemInfo}>
                <Text variant="titleMedium" style={{ fontWeight: '600' }} numberOfLines={1} adjustsFontSizeToFit>{item.name}</Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                    ${item.price}
                </Text>
                </View>
                
                <View style={styles.quantityContainer}>
                <TouchableOpacity 
                    style={[styles.qtyBtn, { backgroundColor: theme.colors.surfaceVariant }]}
                    onPress={() => updateQuantity(item.id, -1)}
                >
                    <Minus size={16} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                
                <Text style={styles.qtyText}>{item.quantity}</Text>
                
                <TouchableOpacity 
                    style={[styles.qtyBtn, { backgroundColor: theme.colors.surfaceVariant }]}
                    onPress={() => updateQuantity(item.id, 1)}
                >
                    <Plus size={16} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>

                <IconButton 
                    icon={() => <Trash2 size={20} color={theme.colors.error} />} 
                    onPress={() => removeItem(item.id)}
                    style={{ marginLeft: 8 }}
                />
                </View>
            </View>
            )}
            ItemSeparatorComponent={() => <Divider />}
            ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={[styles.empty, { color: theme.colors.onSurfaceVariant }]}>Savatcha bo'sh</Text>
                <Text style={{ textAlign: 'center', opacity: 0.5 }}>Sotish uchun mahsulotni tanlang</Text>
            </View>
            }
        />

        <Surface style={[styles.footer, { backgroundColor: theme.colors.elevation.level1 }]} elevation={4}>
            <View style={styles.totalRow}>
            <Text variant="titleMedium">Jami summa</Text>
            <Text 
                variant="headlineSmall" 
                style={[styles.totalAmount, { color: theme.colors.primary }]}
                numberOfLines={1}
                adjustsFontSizeToFit
            >
                ${(total || 0).toFixed(2)}
            </Text>
            </View>
            <Button 
            mode="contained" 
            onPress={handleCheckout} 
            disabled={cart.length === 0}
            style={styles.checkoutBtn}
            contentStyle={{ height: 50 }}
            labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
            >
                Sotuvni yakunlash
            </Button>
        </Surface>

        <BarcodeScannerModal
            visible={scannerVisible}
            onClose={() => setScannerVisible(false)}
            onScan={handleScan}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  inputCard: { margin: 16, marginBottom: 8, borderRadius: 12, overflow: 'visible', zIndex: 10 },
  row: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1 },
  suggestions: { 
    marginTop: 4, 
    borderRadius: 8, 
    backgroundColor: 'white',
    maxHeight: 250,
    zIndex: 100
  },
  suggestionItem: { paddingVertical: 0 },
  list: { padding: 16 },
  cartItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 12 
  },
  itemInfo: { flex: 1, paddingRight: 8 },
  quantityContainer: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  qtyText: { 
    width: 26, 
    textAlign: 'center', 
    fontWeight: 'bold', 
    fontSize: 15 
  },
  footer: { 
    padding: 20, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)'
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  totalAmount: { fontWeight: 'bold' },
  checkoutBtn: { borderRadius: 12 },
  emptyContainer: { marginTop: 100 },
  empty: { textAlign: 'center', fontSize: 18, marginBottom: 8 }
});

export default SalesScreen;
