import React, { useState } from "react";
import { StyleSheet, View, ScrollView, Alert } from "react-native";
import {
  Text,
  TextInput,
  Button,
  Card,
  List,
  useTheme,
  IconButton,
} from "react-native-paper";
import { ChevronLeft } from "lucide-react-native";
import { productService } from "../services/product.service";
import BarcodeScannerModal from "../components/BarcodeScannerModal";
import Header from "../components/Header";

const StockManagementScreen = ({ navigation }: any) => {
  const [barcode, setBarcode] = useState("");
  const [product, setProduct] = useState<any>(null);
  const [quantityToAdd, setQuantityToAdd] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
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
    }
  };

  const handleUpdateStock = async () => {
    if (!product || !quantityToAdd) return;
    setSubmitting(true);
    try {
      await productService.updateProductStock(
        product.id,
        parseInt(quantityToAdd)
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
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Header
        title="Ombor Boshqaruvi"
        subtitle="Mahsulotlar sonini ko'paytirish"
        leftComponent={
          <IconButton
            icon={() => (
              <ChevronLeft size={24} color={theme.colors.onSurface} />
            )}
            size={24}
            onPress={() => navigation.goBack()}
          />
        }
      />
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            Omborni to'ldirish
          </Text>
          <View style={styles.row}>
            <TextInput
              label="Shtrix-kodni skanerlang yoki kiriting"
              value={barcode}
              onChangeText={setBarcode}
              mode="outlined"
              style={styles.input}
              right={
                <TextInput.Icon
                  icon="camera"
                  onPress={() => setScannerVisible(true)}
                />
              }
              onSubmitEditing={() => searchProduct()}
            />
            <Button
              mode="contained"
              onPress={() => searchProduct()}
              style={styles.searchBtn}
              loading={loading}
            >
              Qidirish
            </Button>
          </View>

          {product && (
            <View
              style={[
                styles.productInfo,
                { borderTopColor: theme.colors.outlineVariant },
              ]}
            >
              <List.Item
                title={product.name}
                description={`Joriy miqdor: ${product.quantity} | Narxi: $${product.price}`}
                left={(props) => (
                  <List.Icon {...props} icon="package-variant" />
                )}
              />
              <TextInput
                label="Qo'shiladigan miqdor"
                value={quantityToAdd}
                onChangeText={setQuantityToAdd}
                mode="outlined"
                keyboardType="numeric"
                style={styles.input}
              />
              <Button
                mode="contained"
                onPress={handleUpdateStock}
                loading={submitting}
                disabled={submitting || !quantityToAdd}
                style={styles.actionBtn}
              >
                Partiyani qabul qilish
              </Button>
            </View>
          )}
        </Card.Content>
      </Card>

      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={handleScan}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  card: { borderRadius: 12 },
  title: { marginBottom: 20, textAlign: "center", fontWeight: "bold" },
  row: { flexDirection: "row", alignItems: "center" },
  input: { flex: 1, marginBottom: 12 },
  searchBtn: { marginLeft: 8, height: 50, justifyContent: "center" },
  productInfo: { marginTop: 24, paddingTop: 24, borderTopWidth: 1 },
  actionBtn: { marginTop: 16, height: 48, justifyContent: "center" },
});

export default StockManagementScreen;
