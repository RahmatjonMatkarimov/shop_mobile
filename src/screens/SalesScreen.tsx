import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TextInput as NativeTextInput,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  TextInput,
  Button,
  Card,
  Text,
  IconButton,
  Surface,
  useTheme,
  Avatar,
  FAB,
} from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { productService } from "../services/product.service";
import { saleService } from "../services/sale.service";
import BarcodeScannerModal from "../components/BarcodeScannerModal";
import { Product } from "../types";
import {
  Plus,
  Minus,
  Trash2,
  Search,
  X,
  ScanLine,
  ShoppingCart,
  Package,
} from "lucide-react-native";
import Header from "../components/Header";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatCurrency } from "../utils/format";

/* Restore Styles */
const styles = StyleSheet.create({
  container: { flex: 1 },
  scanBtn: {
    padding: 10,
    borderRadius: 12,
  },
  searchContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    zIndex: 100,
  },
  input: {
    elevation: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  suggestions: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    borderRadius: 16,
    maxHeight: 300,
    zIndex: 1000,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  productIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  list: { padding: 16, paddingBottom: 100 },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    marginBottom: 8,
    borderRadius: 12,
  },
  itemInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  cartItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 2,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  qtyText: {
    minWidth: 24,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
    marginHorizontal: 4,
  },
  deleteBtn: {
    padding: 8,
    marginLeft: 4,
  },
  footer: {
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalAmount: { fontWeight: "900" },
  checkoutBtn: { borderRadius: 16 },
  emptyContainer: { alignItems: "center", marginTop: 80 },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  empty: { fontSize: 20, fontWeight: "bold", marginBottom: 8 },
});

const CartItem = ({
  item,
  onUpdateQuantity,
  onSetQuantity,
  onRemove,
  theme,
}: any) => {
  const [val, setVal] = useState(item.quantity.toString());

  useFocusEffect(
    useCallback(() => {
      setVal(item.quantity.toString());
    }, [item.quantity]),
  );

  // Also sync when prop updates directly
  React.useEffect(() => {
    setVal(item.quantity.toString());
  }, [item.quantity]);

  const handleBlur = () => {
    // Replace comma with dot if user used comma
    const normalized = val.replace(",", ".");
    const num = parseFloat(normalized);
    if (!isNaN(num) && num > 0) {
      if (num !== item.quantity) {
        onSetQuantity(item.id, num);
      }
    } else {
      setVal(item.quantity.toString());
    }
  };

  return (
    <Surface
      style={[
        styles.cartItem,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
          borderWidth: 1,
        },
      ]}
      elevation={0}
    >
      <View style={styles.itemInfo}>
        <View
          style={[
            styles.cartItemIcon,
            { backgroundColor: theme.colors.primary + "10" },
          ]}
        >
          <ShoppingCart size={20} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            variant="titleMedium"
            style={{ fontWeight: "700", color: theme.colors.onSurface }}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <Text
            variant="bodyMedium"
            style={{ color: theme.colors.primary, fontWeight: "600" }}
          >
            {formatCurrency(item.price)}
            <Text style={{ color: theme.colors.onSurfaceVariant }}>
              {" "}
              x {item.quantity} {!item.barcode ? "kg" : "dona"}
            </Text>
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.quantityContainer,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
      >
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => onUpdateQuantity(item.id, -1)}
        >
          <Minus size={18} color={theme.colors.onSurface} />
        </TouchableOpacity>

        <NativeTextInput
          value={val}
          onChangeText={setVal}
          onBlur={handleBlur}
          keyboardType="numeric"
          style={[
            styles.qtyText,
            { color: theme.colors.onSurface, minWidth: 40, padding: 0 },
          ]}
          returnKeyType="done"
        />

        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => onUpdateQuantity(item.id, 1)}
        >
          <Plus size={18} color={theme.colors.onSurface} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={() => onRemove(item.id)}
        style={styles.deleteBtn}
      >
        <Trash2 size={20} color={theme.colors.error} />
      </TouchableOpacity>
    </Surface>
  );
};

const SalesScreen = () => {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    timestamp: number;
  } | null>(null);
  const theme = useTheme();

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, []),
  );

  const loadProducts = async () => {
    try {
      const data = await productService.getProducts();
      setProducts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === "") {
      setFilteredProducts([]);
    } else {
      const q = query.toLowerCase();
      const filtered = products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.barcode?.includes(query),
      );
      setFilteredProducts(filtered.slice(0, 5));
    }
  };

  const handleScan = (data: string) => {
    setSearchQuery("");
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
        setScanResult({
          success: true,
          message: `${product.name} savatchaga qo'shildi`,
          timestamp: Date.now(),
        });
      } else {
        const local = products.find(
          (p) => p.barcode === cleanBarcode || p.boxBarcode === cleanBarcode,
        );
        if (local) {
          addItemToCart(local);
          setScanResult({
            success: true,
            message: `${local.name} savatchaga qo'shildi`,
            timestamp: Date.now(),
          });
        } else {
          setScanResult({
            success: false,
            message: `Mahsulot topilmadi: ${cleanBarcode}`,
            timestamp: Date.now(),
          });
        }
      }
    } catch (error) {
      const local = products.find(
        (p) => p.barcode === cleanBarcode || p.boxBarcode === cleanBarcode,
      );
      if (local) {
        addItemToCart(local);
        setScanResult({
          success: true,
          message: `${local.name} savatchaga qo'shildi`,
          timestamp: Date.now(),
        });
      } else {
        setScanResult({
          success: false,
          message: "Mahsulot qidirishda xatolik yuz berdi",
          timestamp: Date.now(),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const addItemToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      setCart([{ ...product, quantity: 1 }, ...cart]);
    }
    setSearchQuery("");
    setFilteredProducts([]);
    Keyboard.dismiss();
  };

  const setExactQuantity = (id: number, qty: number) => {
    setCart(
      cart.map((item) => (item.id === id ? { ...item, quantity: qty } : item)),
    );
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(
      cart.map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      }),
    );
  };

  const removeItem = (id: number) => {
    Alert.alert("O'chirish", "Mahsulotni savatchadan o'chirasizmi?", [
      { text: "Yo'q", style: "cancel" },
      {
        text: "Ha",
        style: "destructive",
        onPress: () => setCart(cart.filter((item) => item.id !== id)),
      },
    ]);
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      await saleService.createSale({
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
        totalAmount: total,
      });
      Alert.alert("Muvaffaqiyatli", "Sotuv muvaffaqiyatli amalga oshirildi 🎉");
      setCart([]);
      loadProducts();
    } catch (error: any) {
      console.error("Checkout error:", error);
      const message =
        typeof error === "string"
          ? error
          : error.message || "Sotuvda xatolik yuz berdi";
      Alert.alert("Xatolik", message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        edges={["top", "left", "right"]}
      >
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Mahsulot nomi yoki shtrix-kodi..."
            value={searchQuery}
            onChangeText={handleSearch}
            mode="outlined"
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
            outlineStyle={{ borderRadius: 16, borderWidth: 0 }}
            left={
              <TextInput.Icon
                icon={() => (
                  <Search size={20} color={theme.colors.onSurfaceVariant} />
                )}
              />
            }
            right={
              searchQuery ? (
                <TextInput.Icon
                  icon={() => (
                    <X size={20} color={theme.colors.onSurfaceVariant} />
                  )}
                  onPress={() => {
                    setSearchQuery("");
                    setFilteredProducts([]);
                  }}
                />
              ) : null
            }
          />

          {filteredProducts.length > 0 && (
            <Surface
              style={[
                styles.suggestions,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.outlineVariant,
                  borderWidth: 1,
                },
              ]}
              elevation={0}
            >
              {filteredProducts.map((p, index) => (
                <TouchableOpacity
                  key={p.id}
                  style={[
                    styles.suggestionItem,
                    {
                      borderBottomWidth:
                        index === filteredProducts.length - 1 ? 0 : 1,
                      borderBottomColor: theme.colors.surfaceVariant,
                    },
                  ]}
                  onPress={() => addItemToCart(p)}
                >
                  <View
                    style={[
                      styles.productIcon,
                      { backgroundColor: theme.colors.secondaryContainer },
                    ]}
                  >
                    <Package size={20} color={theme.colors.secondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyLarge" style={{ fontWeight: "600" }}>
                      {p.name}
                    </Text>
                    <Text variant="bodySmall" style={{ opacity: 0.6 }}>
                      {p.quantity} {p.unit || (!p.barcode ? "kg" : "dona")}{" "}
                      mavjud
                    </Text>
                  </View>
                  <Text
                    variant="titleMedium"
                    style={{ color: theme.colors.primary, fontWeight: "700" }}
                  >
                    ${p.price}
                  </Text>
                  <Plus
                    size={20}
                    color={theme.colors.primary}
                    style={{ marginLeft: 10 }}
                  />
                </TouchableOpacity>
              ))}
            </Surface>
          )}
        </View>

        <FlatList
          data={cart}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <CartItem
              item={item}
              onUpdateQuantity={updateQuantity}
              onSetQuantity={setExactQuantity}
              onRemove={removeItem}
              theme={theme}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View
                style={[
                  styles.emptyIcon,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              >
                <ShoppingCart
                  size={48}
                  color={theme.colors.onSurfaceVariant}
                  style={{ opacity: 0.5 }}
                />
              </View>
              <Text
                variant="titleMedium"
                style={[styles.empty, { color: theme.colors.onSurfaceVariant }]}
              >
                Savatcha bo'sh
              </Text>
              <Text
                variant="bodyMedium"
                style={{
                  textAlign: "center",
                  opacity: 0.5,
                  color: theme.colors.onSurfaceVariant,
                }}
              >
                Sotish uchun yuqoridan mahsulot qidiring{"\n"}yoki shtrix-kodni
                skanerlang
              </Text>
            </View>
          }
        />

        <Surface
          style={[
            styles.footer,
            {
              backgroundColor: theme.colors.surface,
              paddingBottom: Math.max(20, insets.bottom - 50),
            },
          ]}
          elevation={0}
        >
          <View style={{ gap: 10 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text
                variant="titleMedium"
                style={{
                  color: theme.colors.onSurfaceVariant,
                  fontWeight: "600",
                }}
              >
                Jami summa:
              </Text>
              <Text
                variant="headlineMedium"
                style={{ color: theme.colors.primary, fontWeight: "bold" }}
              >
                ${(total || 0).toLocaleString()}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                mode="contained"
                onPress={handleCheckout}
                disabled={cart.length === 0}
                style={[styles.checkoutBtn, { flex: 1 }]}
                contentStyle={{ height: 50 }}
                labelStyle={{ fontSize: 18, fontWeight: "bold" }}
                icon="check"
              >
                Sotish
              </Button>
              <FAB
                icon="barcode-scan"
                style={{
                  backgroundColor: theme.colors.primary,
                  borderRadius: 16,
                }}
                customSize={50}
                color={theme.colors.onPrimary}
                onPress={() => setScannerVisible(true)}
              />
            </View>
          </View>
        </Surface>

        <BarcodeScannerModal
          visible={scannerVisible}
          onClose={() => setScannerVisible(false)}
          onScan={handleScan}
          closeOnScan={false}
          scanResult={scanResult}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

/* Removed duplicate styles */

export default SalesScreen;
