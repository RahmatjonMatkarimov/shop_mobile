import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  FlatList,
  View,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  Searchbar,
  FAB,
  Text,
  Card,
  Portal,
  Modal,
  TextInput,
  Button,
  IconButton,
  Menu,
  useTheme,
  SegmentedButtons,
  TouchableRipple,
} from "react-native-paper";
import { productService } from "../services/product.service";
import { categoryService } from "../services/category.service";
import { Product, Category } from "../types";
import BarcodeScannerModal from "../components/BarcodeScannerModal";
import MinimalModal from "../components/MinimalModal";
import Header from "../components/Header";
import { ChevronLeft, Scale, Package, Barcode } from "lucide-react-native";
import { notificationService } from "../services/notification.service";
import { notificationStorage } from "../services/notification.storage";
import { formatCurrency } from "../utils/format";

const ProductsScreen = ({ route, navigation }: any) => {
  const categoryIdParam = route?.params?.categoryId;
  useEffect(() => {
    if (categoryIdParam && route.params?.categoryName) {
      // Just title is enough, stack handles back button
    }
  }, [categoryIdParam]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // CRUD State
  const [modalVisible, setModalVisible] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [activeType, setActiveType] = useState<"kg" | "dona" | "barcode">(
    "dona",
  );
  const [form, setForm] = useState({
    name: "",
    price: "",
    costPrice: "",
    barcode: "",
    quantity: "0",
    unit: "dona",
    categoryId: categoryIdParam || 0,
  });
  const [selectionModalVisible, setSelectionModalVisible] = useState(false);

  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);

  // Update form default when param changes
  useEffect(() => {
    if (categoryIdParam) {
      setForm((prev) => ({ ...prev, categoryId: categoryIdParam }));
    }
  }, [categoryIdParam]);

  const fetchData = async () => {
    try {
      const [p, c] = await Promise.all([
        productService.getProducts(),
        categoryService.getCategories(),
      ]);
      setProducts(p);
      setCategories(c);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    notificationService.registerForPushNotificationsAsync();
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!form.name || !form.price) {
      Alert.alert(
        "Xatolik",
        "Iltimos, majburiy maydonlarni to'ldiring (Nomi, Narxi)",
      );
      return;
    }
    const payload: any = {
      name: form.name,
      price: parseFloat(form.price),
      costPrice: form.costPrice ? parseFloat(form.costPrice) : undefined,
      quantity: parseFloat(form.quantity),
      unit: form.unit,
      categoryId: form.categoryId || undefined,
      barcode: form.barcode || undefined,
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
      Alert.alert("Xatolik", "Mahsulotni saqlashda xatolik yuz berdi");
    }
  };

  const openEdit = (p: Product) => {
    setEditId(p.id);
    const type = p.unit === "kg" ? "kg" : p.barcode ? "barcode" : "dona";
    setActiveType(type);
    setForm({
      name: p.name,
      price: p.price.toString(),
      costPrice: p.costPrice?.toString() || "",
      barcode: p.barcode || "",
      quantity: p.quantity.toString(),
      unit: p.unit || "dona",
      categoryId: p.categoryId || 0,
    });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Alert.alert("O'chirish", "Ishonchingiz komilmi?", [
      { text: "Bekor qilish", style: "cancel" },
      {
        text: "O'chirish",
        onPress: async () => {
          await productService.deleteProduct(id);
          fetchData();
        },
        style: "destructive",
      },
    ]);
  };
  const handleTypeSelect = (type: "kg" | "dona" | "barcode") => {
    setActiveType(type);
    setForm({
      name: "",
      price: "",
      costPrice: "",
      barcode: "",
      quantity: "0",
      unit: type === "kg" ? "kg" : "dona",
      categoryId: categoryIdParam || 0,
    });
    setSelectionModalVisible(false);
    setModalVisible(true);
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode?.includes(searchQuery);
    const matchesCategory = categoryIdParam
      ? p.categoryId === categoryIdParam
      : true;
    return matchesSearch && matchesCategory;
  });

  const selectedCatName =
    categories.find((c) => c.id === form.categoryId)?.name ||
    "Kategoriyani tanlang (ixtiyoriy)";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Header
        title={route.params?.categoryName || "Mahsulotlar"}
        isBack={!!categoryIdParam}
      />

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
          keyExtractor={(item) => item.id.toString()}
          refreshing={refreshing}
          onRefresh={fetchData}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card
              style={[
                styles.card,
                { borderColor: theme.colors.outlineVariant, borderWidth: 1 },
              ]}
              elevation={0}
            >
              <Card.Title
                title={item.name}
                titleVariant="titleMedium"
                subtitle={`Miqdor: ${item.quantity} ${item.unit || (!item.barcode ? "kg" : "dona")} | ${formatCurrency(item.price)}`}
                right={(props) => (
                  <View style={styles.cardActions}>
                    <IconButton
                      {...props}
                      icon="pencil"
                      size={20}
                      onPress={() => openEdit(item)}
                    />
                    <IconButton
                      {...props}
                      icon="delete"
                      size={20}
                      onPress={() => handleDelete(item.id)}
                    />
                  </View>
                )}
              />
            </Card>
          )}
        />
      )}

      <MinimalModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={editId ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView>
            <TextInput
              label="Nomi *"
              value={form.name}
              onChangeText={(t) => setForm({ ...form, name: t })}
              style={styles.input}
              mode="outlined"
            />
            <View style={styles.row}>
              <TextInput
                label="Narxi *"
                value={form.price}
                onChangeText={(t) => setForm({ ...form, price: t })}
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                keyboardType="numeric"
                mode="outlined"
              />
              <TextInput
                label="Tan narxi"
                value={form.costPrice}
                onChangeText={(t) => setForm({ ...form, costPrice: t })}
                style={[styles.input, { flex: 1 }]}
                keyboardType="numeric"
                mode="outlined"
              />
            </View>

            {activeType === "barcode" && (
              <TextInput
                label="Shtrix-kod"
                value={form.barcode}
                onChangeText={(t) => setForm({ ...form, barcode: t })}
                style={styles.input}
                mode="outlined"
                right={
                  <TextInput.Icon
                    icon="camera"
                    onPress={() => setScannerVisible(true)}
                  />
                }
              />
            )}
            <TextInput
              label={
                activeType === "kg" ? "Boshlang'ich og'irlik (kg)" : "Miqdor"
              }
              value={form.quantity}
              onChangeText={(t) => setForm({ ...form, quantity: t })}
              style={styles.input}
              keyboardType="numeric"
              disabled={!!editId}
              mode="outlined"
            />

            {!categoryIdParam && (
              <>
                <Text variant="labelLarge" style={styles.label}>
                  Kategoriya
                </Text>
                <Menu
                  visible={categoryMenuVisible}
                  onDismiss={() => setCategoryMenuVisible(false)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => setCategoryMenuVisible(true)}
                      style={styles.menuAnchor}
                    >
                      {selectedCatName}
                    </Button>
                  }
                >
                  {categories.map((c) => (
                    <Menu.Item
                      key={c.id}
                      onPress={() => {
                        setForm({ ...form, categoryId: c.id });
                        setCategoryMenuVisible(false);
                      }}
                      title={c.name}
                    />
                  ))}
                </Menu>
              </>
            )}

            <Button
              mode="contained"
              onPress={handleSave}
              style={styles.saveBtn}
            >
              Mahsulotni saqlash
            </Button>
          </ScrollView>
        </KeyboardAvoidingView>
      </MinimalModal>

      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={(data) => {
          setForm((prev) => ({ ...prev, barcode: data }));
          setScannerVisible(false);
        }}
      />

      <MinimalModal
        visible={selectionModalVisible}
        onClose={() => setSelectionModalVisible(false)}
        title="Mahsulot turini tanlang"
        subtitle="Qanday turdagi mahsulot qo'shmoqchisiz?"
      >
        <View style={styles.selectionContainer}>
          <TouchableRipple
            onPress={() => handleTypeSelect("kg")}
            style={[
              styles.typeCard,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <View style={styles.typeCardContent}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <Scale size={28} color={theme.colors.onPrimaryContainer} />
              </View>
              <View style={styles.typeTextContainer}>
                <Text variant="titleSmall" style={styles.typeTitle}>
                  Kiloli mahsulot
                </Text>
                <Text variant="bodySmall" style={styles.typeSubtitle}>
                  Vazn (kg) bilan o'lchanadigan mahsulotlar
                </Text>
              </View>
            </View>
          </TouchableRipple>

          <TouchableRipple
            onPress={() => handleTypeSelect("dona")}
            style={[
              styles.typeCard,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <View style={styles.typeCardContent}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: theme.colors.secondaryContainer },
                ]}
              >
                <Package size={28} color={theme.colors.onSecondaryContainer} />
              </View>
              <View style={styles.typeTextContainer}>
                <Text variant="titleSmall" style={styles.typeTitle}>
                  Donali mahsulot
                </Text>
                <Text variant="bodySmall" style={styles.typeSubtitle}>
                  Dona yoki quti bilan sanaladigan mahsulotlar
                </Text>
              </View>
            </View>
          </TouchableRipple>

          <TouchableRipple
            onPress={() => handleTypeSelect("barcode")}
            style={[
              styles.typeCard,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <View style={styles.typeCardContent}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: theme.colors.tertiaryContainer },
                ]}
              >
                <Barcode size={28} color={theme.colors.onTertiaryContainer} />
              </View>
              <View style={styles.typeTextContainer}>
                <Text variant="titleSmall" style={styles.typeTitle}>
                  Shtrix-kodli mahsulot
                </Text>
                <Text variant="bodySmall" style={styles.typeSubtitle}>
                  Shtrix-kod orqali tezkor qidiriladigan mahsulotlar
                </Text>
              </View>
            </View>
          </TouchableRipple>
        </View>
      </MinimalModal>

      <FAB
        icon="plus"
        style={[
          styles.fab,
          {
            
            backgroundColor: theme.colors.primary,
          },
        ]}
        color="white"
        onPress={() => {
          setEditId(null);
          setSelectionModalVisible(true);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchbar: { margin: 8, elevation: 2 },
  list: { paddingHorizontal: 8, paddingBottom: 80, paddingTop: 4 },
  card: { marginBottom: 8 },
  fab: { position: "absolute", margin: 16, right: 0, bottom: 0 },
  modal: { padding: 20, margin: 20, borderRadius: 12, maxHeight: "80%" },
  modalTitle: { marginBottom: 16, textAlign: "center", fontWeight: "bold" },
  input: { marginBottom: 12 },
  row: { flexDirection: "row", gap: 8 },
  label: { marginBottom: 4, marginTop: 8 },
  menuAnchor: { marginBottom: 12 },
  saveBtn: { marginTop: 16 },
  loader: { marginTop: 50 },
  cardActions: { flexDirection: "row", alignItems: "center", paddingRight: 4 },
  selectionContainer: {
    gap: 12,
    paddingTop: 8,
  },
  typeCard: {
    borderRadius: 16,
    overflow: "hidden",
  },
  typeCardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  iconContainer: {
    width: 54,
    height: 54,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  typeTextContainer: {
    flex: 1,
  },
  typeTitle: {
    fontWeight: "600",
    marginBottom: 2,
  },
  typeSubtitle: {
    opacity: 0.7,
  },
});

export default ProductsScreen;
