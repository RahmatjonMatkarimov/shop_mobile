import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl } from "react-native";
import { Text, useTheme, Card, IconButton } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { AlertTriangle } from "lucide-react-native";
import { productService } from "../services/product.service";
import { formatCurrency } from "../utils/format";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/Header";

const LowStockScreen = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  const loadData = async () => {
    try {
      setLoading(true);
      const allProducts = await productService.getProducts();
      // Filter for quantity <= 5
      const lowStock = allProducts
        .filter((p: any) => p.quantity <= 5)
        .sort((a: any, b: any) => a.quantity - b.quantity);
      setProducts(lowStock);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const renderItem = ({ item }: { item: any }) => (
    <Card
      style={[
        styles.card,
        {
          borderColor: theme.colors.outlineVariant,
          borderWidth: 1,
          backgroundColor: theme.colors.surface,
        },
      ]}
      elevation={0}
    >
      <Card.Title
        title={item.name}
        titleVariant="titleMedium"
        titleStyle={{ fontWeight: "700" }}
        subtitle={`Narxi: ${formatCurrency(item.price)}`}
        left={(props) => (
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: theme.colors.errorContainer },
            ]}
          >
            <Text style={{ fontWeight: "bold", color: theme.colors.error }}>
              {item.quantity}
            </Text>
          </View>
        )}
        right={(props) => (
          <View style={styles.rightContainer}>
            <Text variant="bodySmall" style={{ color: theme.colors.error }}>
              {item.quantity === 0 ? "Tugagan" : "Kam qolgan"}
            </Text>
            <Text
              variant="labelSmall"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              {item.unit || (!item.barcode ? "kg" : "dona")}
            </Text>
          </View>
        )}
      />
    </Card>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top", "left", "right"]}
    >
      <Header
        title="Kam qolgan mahsulotlar"
        subtitle="Qoldiq miqdori 5 va undan kam"
        isBack={true}
      />

      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <AlertTriangle size={48} color={theme.colors.primary} />
              <Text
                style={[
                  styles.emptyText,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                Barcha mahsulotlar yetarli miqdorda
              </Text>
            </View>
          ) : null
        }
        contentContainerStyle={[
          styles.list,
          products.length === 0 && styles.centerContent,
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
    paddingBottom: 20,
  },
  card: {
    marginBottom: 12,
    borderRadius: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  rightContainer: {
    justifyContent: "center",
    alignItems: "flex-end",
    paddingRight: 16,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyText: {
    marginTop: 16,
    textAlign: "center",
    fontSize: 16,
  },
  centerContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
});

export default LowStockScreen;
