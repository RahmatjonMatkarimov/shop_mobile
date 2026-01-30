import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl } from "react-native";
import { Text, useTheme, Card, Divider } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { TrendingUp, AlertTriangle } from "lucide-react-native";
import { statisticsService } from "../services/statistics.service";
import { formatCurrency } from "../utils/format";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/Header";

const TopSellingScreen = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  const loadData = async () => {
    try {
      setLoading(true);
      // Fetch top 100 products to simulate "All" popular products
      const topProducts = await statisticsService.getTopSelling(100);
      setProducts(topProducts);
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

  const renderItem = ({ item, index }: { item: any; index: number }) => (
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
              styles.rankContainer,
              {
                backgroundColor:
                  index < 3
                    ? theme.colors.primaryContainer
                    : theme.colors.surfaceVariant,
              },
            ]}
          >
            <Text
              style={{
                fontWeight: "bold",
                color:
                  index < 3
                    ? theme.colors.primary
                    : theme.colors.onSurfaceVariant,
                fontSize: 16,
              }}
            >
              #{index + 1}
            </Text>
          </View>
        )}
        right={(props) => (
          <View style={styles.rightContainer}>
            <Text
              variant="titleMedium"
              style={{ fontWeight: "bold", color: theme.colors.primary }}
            >
              {item.soldQuantity}
            </Text>
            <Text
              variant="labelSmall"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              sotilgan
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
        title="Eng ko'p sotilganlar"
        subtitle="Sotuvlar soni bo'yicha reyting"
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
              <TrendingUp size={48} color={theme.colors.outline} />
              <Text
                style={[
                  styles.emptyText,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                Hozircha sotuvlar mavjud emas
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
  rankContainer: {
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

export default TopSellingScreen;
