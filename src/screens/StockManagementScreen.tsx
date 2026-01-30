import React, { useState } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from "react-native";
import {
  Text,
  TextInput,
  Button,
  Surface,
  useTheme,
  Avatar,
  Divider,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { Package, Search, Plus, ScanLine } from "lucide-react-native";
import { productService } from "../services/product.service";
import BarcodeScannerModal from "../components/BarcodeScannerModal";
import Header from "../components/Header";
import { formatCurrency } from "../utils/format";

const StockManagementScreen = ({ navigation }: any) => {
  const [barcode, setBarcode] = useState("");
  const [product, setProduct] = useState<any>(null);
  const [quantityToAdd, setQuantityToAdd] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  const handleScan = (data: string) => {
    setBarcode(data);
    searchProduct(data);
  };

  const searchProduct = async (code?: string) => {
    const codeToUse = code || barcode;
    if (!codeToUse) return;
    setLoading(true);
    setProduct(null);
    try {
      const data = await productService.getProductByBarcode(codeToUse);
      if (data) {
        setProduct(data);
      } else {
        Alert.alert("Topilmadi", "Ushbu shtrix-kodli mahsulot mavjud emas");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Xatolik", "Mahsulot qidirishda xatolik yuz berdi");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (barcode) {
      searchProduct(barcode);
    } else {
      setTimeout(() => setRefreshing(false), 500);
    }
  };

  const handleUpdateStock = async () => {
    if (!product || !quantityToAdd) return;
    setSubmitting(true);
    try {
      await productService.updateProductStock(
        product.id,
        parseInt(quantityToAdd),
      );
      Alert.alert("Muvaffaqiyatli", "Ombor muvaffaqiyatli yangilandi");
      setProduct(null);
      setBarcode("");
      setQuantityToAdd("");
    } catch (error) {
      Alert.alert("Xatolik", "Omborni yangilashda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <Header
        title="Ombor Boshqaruvi"
        subtitle="Mahsulotlar sonini ko'paytirish"
        isBack={true}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Surface
          style={[
            styles.searchCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
          elevation={0}
        >
          <View style={styles.searchRow}>
            <TextInput
              label="Shtrix-kod"
              value={barcode}
              onChangeText={setBarcode}
              mode="outlined"
              style={styles.searchInput}
              right={
                <TextInput.Icon
                  icon={() => (
                    <ScanLine size={24} color={theme.colors.primary} />
                  )}
                  onPress={() => setScannerVisible(true)}
                />
              }
              onSubmitEditing={() => searchProduct()}
            />
            <Button
              mode="contained-tonal"
              onPress={() => searchProduct()}
              style={styles.searchBtn}
              contentStyle={{ height: 50 }}
              loading={loading}
              icon={() => (
                <Search size={20} color={theme.colors.onSecondaryContainer} />
              )}
            >
              Qidirish
            </Button>
          </View>
        </Surface>

        {product && (
          <Surface
            style={[
              styles.productCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
              },
            ]}
            elevation={0}
          >
            <View style={styles.productHeader}>
              <Avatar.Icon
                size={48}
                icon="package-variant"
                style={{ backgroundColor: theme.colors.secondaryContainer }}
                color={theme.colors.secondary}
              />
              <View style={styles.productTexts}>
                <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
                  {product.name}
                </Text>
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.outline }}
                >
                  Shtrix-kod: {product.barcode || "Mavjud emas"}
                </Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text
                  variant="labelMedium"
                  style={{ color: theme.colors.outline }}
                >
                  Joriy miqdor
                </Text>
                <Text
                  variant="headlineSmall"
                  style={{ fontWeight: "bold", color: theme.colors.primary }}
                >
                  {product.quantity}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text
                  variant="labelMedium"
                  style={{ color: theme.colors.outline }}
                >
                  Sotuv narxi
                </Text>
                <Text
                  variant="headlineSmall"
                  style={{ fontWeight: "bold", color: theme.colors.onSurface }}
                >
                  ${product.price}
                </Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            <Text variant="titleMedium" style={styles.actionTitle}>
              Miqdor qo'shish
            </Text>

            <View style={styles.actionRow}>
              <TextInput
                label="Qo'shiladigan miqdor"
                value={quantityToAdd}
                onChangeText={setQuantityToAdd}
                mode="outlined"
                keyboardType="numeric"
                style={{ flex: 1 }}
              />
            </View>

            <Button
              mode="contained"
              onPress={handleUpdateStock}
              loading={submitting}
              disabled={submitting || !quantityToAdd}
              style={styles.submitBtn}
              contentStyle={{ height: 50 }}
              icon={() => <Plus size={20} color="white" />}
            >
              Qabul qilish
            </Button>
          </Surface>
        )}
      </ScrollView>

      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={handleScan}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  searchCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "transparent",
  },
  searchBtn: {
    justifyContent: "center",
    borderRadius: 12,
  },
  productCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  productHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  productTexts: {
    flex: 1,
  },
  divider: {
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  actionTitle: {
    marginBottom: 12,
    fontWeight: "700",
  },
  actionRow: {
    marginBottom: 16,
  },
  submitBtn: {
    borderRadius: 12,
  },
});

export default StockManagementScreen;
