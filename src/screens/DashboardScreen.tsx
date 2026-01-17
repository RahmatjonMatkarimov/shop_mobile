import {
  StyleSheet,
  View,
  ScrollView,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Platform,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Text,
  Card,
  Surface,
  useTheme,
  List,
  Divider,
  SegmentedButtons,
  Button,
  IconButton,
  Avatar,
} from "react-native-paper";
import { statisticsService } from "../services/statistics.service";
import { saleService } from "../services/sale.service";
import { productService } from "../services/product.service";
import {
  Package,
  TrendingDown,
  TrendingUp,
  ShoppingCart,
  Wallet,
  Star,
  LayoutGrid,
  Download,
  Trash2,
  Calendar,
} from "lucide-react-native";
import { DashboardStats } from "../types";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { authService } from "../services/auth.service";
import { useState, useEffect } from "react";
import StatCard from "../components/StatCard";
import Header from "../components/Header";

import { useSafeAreaInsets } from "react-native-safe-area-context";

const DashboardScreen = () => {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [topSelling, setTopSelling] = useState<any[]>([]);
  const [categoryStats, setCategoryStats] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  const docDir =
    FileSystem.documentDirectory || FileSystem.cacheDirectory || "";
  const writeString = FileSystem.writeAsStringAsync;

  const getDateRange = (p: string) => {
    const end = new Date();
    const start = new Date();
    if (p === "today") start.setHours(0, 0, 0, 0);
    else if (p === "week") start.setDate(end.getDate() - 7);
    else if (p === "month") start.setMonth(end.getMonth() - 1);
    else if (p === "year") start.setFullYear(end.getFullYear() - 1);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  };

  const loadData = async () => {
    try {
      await authService.getUser();
      const { startDate, endDate } = getDateRange(period);
      const [dashboardData, topData, catData, allProducts] = await Promise.all([
        statisticsService.getDashboardStats(startDate, endDate),
        statisticsService.getTopSelling(),
        statisticsService.getCategoryStats(),
        productService.getProducts(),
      ]);
      setStats(dashboardData);
      setTopSelling(topData);
      setCategoryStats(catData);
      setLowStockProducts(
        allProducts
          .filter((p: any) => p.quantity <= 5)
          .sort((a: any, b: any) => a.quantity - b.quantity),
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [period]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleExport = async () => {
    try {
      const base64Data = await statisticsService.exportSales();
      const fileUri = `${docDir}savdolar_hisoboti.xlsx`;
      if (writeString) {
        await writeString(fileUri, base64Data, { encoding: "base64" });
      } else {
        throw new Error("Eksport funksiyasi mavjud emas");
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert("Xatolik", "Sharing bu qurilmada mavjud emas");
      }
    } catch (error) {
      console.error("Export error", error);
      Alert.alert("Xatolik", "Eksport qilishda xatolik yuz berdi");
    }
  };

  if (loading && !refreshing) {
    return (
      <View
        style={[styles.centered, { backgroundColor: theme.colors.background }]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: Math.max(20, insets.bottom + 20) },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        <View style={styles.periodSelector}>
          <SegmentedButtons
            value={period}
            onValueChange={setPeriod}
            buttons={[
              { value: "today", label: "Bugun", icon: "calendar-today" },
              { value: "week", label: "Hafta" },
              { value: "month", label: "Oy" },
              { value: "year", label: "Yil" },
            ]}
            density="medium"
            style={styles.segmentedButtons}
          />
        </View>

        <View style={styles.actionRow}>
          <Button
            mode="contained-tonal"
            icon={() => <Download size={18} color={theme.colors.primary} />}
            onPress={handleExport}
            style={styles.exportBtn}
            contentStyle={{ height: 44 }}
          >
            Hisobotni yuklash (Excel)
          </Button>
        </View>

        <View style={styles.grid}>
          <View style={styles.col}>
            <StatCard
              title="Jami tushum"
              value={`${stats?.totalRevenue?.toLocaleString() || "0"} SO'M`}
              icon={Wallet}
              colors={["#4f46e5"]}
              style={styles.card}
            />
            <StatCard
              title="Kirim narxi"
              value={`${stats?.totalExpense?.toLocaleString() || "0"} SO'M`}
              icon={TrendingDown}
              colors={["#f59e0b"]}
              style={styles.card}
            />
          </View>
          <View style={styles.col}>
            <StatCard
              title="Sof foyda"
              value={`${stats?.totalProfit?.toLocaleString() || "0"} SO'M`}
              icon={TrendingUp}
              colors={["#10b981"]}
              style={styles.card}
            />
            <StatCard
              title="Qarzlar"
              value={`${stats?.totalDebts?.toLocaleString() || "0"} SO'M`}
              icon={LayoutGrid}
              colors={["#e11d48"]}
              style={styles.card}
            />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Eng ko'p sotilganlar
          </Text>
        </View>

        <Surface
          style={[
            styles.surfaceCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
              borderWidth: 1,
            },
          ]}
          elevation={0}
        >
          {topSelling.length === 0 ? (
            <Text style={styles.emptyText}>Ma'lumot mavjud emas</Text>
          ) : (
            topSelling.map((product, index) => (
              <View key={product.id}>
                <List.Item
                  title={product.name}
                  description={product.category?.name || "Kategoriyasiz"}
                  left={(props) => (
                    <View
                      style={[
                        styles.rankBadge,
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
                        }}
                      >
                        #{index + 1}
                      </Text>
                    </View>
                  )}
                  right={() => (
                    <View style={styles.soldContainer}>
                      <Text
                        variant="titleMedium"
                        style={{
                          fontWeight: "bold",
                          color: theme.colors.primary,
                        }}
                      >
                        {product.soldQuantity}
                      </Text>
                      <Text
                        variant="labelSmall"
                        style={{ color: theme.colors.onSurfaceVariant }}
                      >
                        {product.unit || (!product.barcode ? "kg" : "dona")}
                      </Text>
                    </View>
                  )}
                  titleStyle={{ fontWeight: "700" }}
                />
                {index < topSelling.length - 1 && (
                  <Divider style={{ marginLeft: 56 }} />
                )}
              </View>
            ))
          )}
        </Surface>

        <View style={styles.sectionHeader}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Kategoriyalar ulushi
          </Text>
        </View>

        <Surface
          style={[
            styles.surfaceCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
              borderWidth: 1,
            },
          ]}
          elevation={0}
        >
          <View style={{ padding: 16 }}>
            {categoryStats.length === 0 ? (
              <Text style={styles.emptyText}>Ma'lumot mavjud emas</Text>
            ) : (
              categoryStats.map((cat, index) => (
                <View
                  key={cat.id}
                  style={{
                    marginBottom: index < categoryStats.length - 1 ? 20 : 0,
                  }}
                >
                  <View style={styles.categoryInfo}>
                    <Text variant="bodyMedium" style={{ fontWeight: "600" }}>
                      {cat.name}
                    </Text>
                    <Text variant="labelSmall" style={{ fontWeight: "bold" }}>
                      {cat.productCount} ta
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.progressBarBG,
                      { backgroundColor: theme.colors.surfaceVariant },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: theme.colors.primary,
                          width: `${Math.min(100, (cat.productCount / (stats?.totalProducts || 1)) * 100)}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </View>
        </Surface>

        <View style={styles.sectionHeader}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            So'nggi savdolar
          </Text>
        </View>

        <Surface
          style={[
            styles.surfaceCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
              borderWidth: 1,
            },
          ]}
          elevation={0}
        >
          {!stats?.recentSales || stats.recentSales.length === 0 ? (
            <Text style={styles.emptyText}>Hozircha sotuvlar yo'q</Text>
          ) : (
            stats.recentSales.map((sale: any, index: number) => (
              <View key={sale.id}>
                <List.Item
                  title={`Sotuv #${sale.id}`}
                  description={
                    new Date(sale.createdAt).toLocaleDateString() +
                    " " +
                    new Date(sale.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  }
                  left={(props) => (
                    <Avatar.Icon
                      {...props}
                      icon="cart-outline"
                      size={40}
                      style={{
                        backgroundColor: theme.colors.secondaryContainer,
                      }}
                      color={theme.colors.secondary}
                    />
                  )}
                  right={() => (
                    <View style={styles.amountBadge}>
                      <Text style={{ fontWeight: "800", color: "#10b981" }}>
                        +{sale.totalAmount.toLocaleString()} SO'M
                      </Text>
                    </View>
                  )}
                  titleStyle={{ fontWeight: "700" }}
                />
                {index < stats.recentSales.length - 1 && (
                  <Divider style={{ marginLeft: 72 }} />
                )}
              </View>
            ))
          )}
        </Surface>

        <View style={styles.sectionHeader}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Kam qolgan mahsulotlar
          </Text>
        </View>

        <Surface
          style={[
            styles.surfaceCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
              borderWidth: 1,
            },
          ]}
          elevation={0}
        >
          {lowStockProducts.length === 0 ? (
            <Text style={styles.emptyText}>Barcha mahsulotlar yetarli</Text>
          ) : (
            lowStockProducts.slice(0, 5).map((product, index) => (
              <View key={product.id}>
                <List.Item
                  title={product.name}
                  description={product.category?.name || "Kategoriyasiz"}
                  left={(props) => (
                    <View
                      style={[
                        styles.rankBadge,
                        {
                          backgroundColor: theme.colors.errorContainer,
                          marginLeft: 16,
                          marginRight: 8,
                          minWidth: 40,
                          paddingHorizontal: 4,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontWeight: "bold",
                          color: theme.colors.error,
                          textAlign: "center",
                        }}
                      >
                        {product.quantity}
                      </Text>
                      <Text
                        style={{
                          fontSize: 10,
                          color: theme.colors.error,
                          textAlign: "center",
                        }}
                      >
                        {product.unit || (!product.barcode ? "kg" : "dona")}
                      </Text>
                    </View>
                  )}
                  right={() => (
                    <View style={styles.soldContainer}>
                      <Text
                        variant="titleMedium"
                        style={{
                          fontWeight: "bold",
                          color: theme.colors.error,
                        }}
                      >
                        Kam qoldi
                      </Text>
                    </View>
                  )}
                  titleStyle={{ fontWeight: "700" }}
                />
                {index < Math.min(lowStockProducts.length, 5) - 1 && (
                  <Divider style={{ marginLeft: 56 }} />
                )}
              </View>
            ))
          )}
        </Surface>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, paddingTop: 18 },
  contentContainer: { paddingHorizontal: 16, paddingBottom: 20 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  periodSelector: { marginBottom: 20 },
  segmentedButtons: { backgroundColor: "transparent" },
  grid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  col: {
    flex: 1,
    gap: 12,
  },
  actionRow: {
    marginBottom: 16,
  },
  exportBtn: {
    borderRadius: 12,
  },
  card: { height: 140 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: { fontWeight: "900", letterSpacing: -0.5 },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  surfaceCard: {
    borderRadius: 24,
    overflow: "hidden",
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginLeft: 16,
    marginRight: 8,
  },
  soldContainer: {
    justifyContent: "center",
    alignItems: "flex-end",
    paddingRight: 16,
  },
  categoryInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressBarBG: {
    height: 10,
    borderRadius: 5,
    width: "100%",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  amountBadge: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  emptyText: {
    padding: 32,
    textAlign: "center",
    opacity: 0.5,
  },
});

export default DashboardScreen;
