import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import {
  Text,
  Card,
  List,
  Divider,
  useTheme,
  Surface,
  IconButton,
} from "react-native-paper";
import { saleService } from "../services/sale.service";
import {
  ChevronDown,
  ChevronUp,
  History,
  Trash2,
  ChevronLeft,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/Header";

const SalesHistoryScreen = ({ navigation }: any) => {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const theme = useTheme();

  const fetchSales = async () => {
    try {
      const data = await saleService.getSales();
      setSales(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSales();
  };

  const handleClearHistory = () => {
    Alert.alert(
      "Tozalash",
      "Sotuv tarixini butunlay o'chirib tashlamoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.",
      [
        { text: "Bekor qilish", style: "cancel" },
        {
          text: "Tozalash",
          style: "destructive",
          onPress: async () => {
            try {
              await saleService.clearSales();
              fetchSales();
              Alert.alert("Muvaffaqiyat", "Sotuv tarixi tozalandi");
            } catch (error) {
              Alert.alert("Xatolik", "Tarixni tozalashda xatolik yuz berdi");
            }
          },
        },
      ]
    );
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const renderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedId === item.id;
    const date = new Date(item.createdAt).toLocaleString();

    return (
      <Card
        style={[
          styles.card,
          { borderColor: theme.colors.outlineVariant, borderWidth: 1 },
        ]}
        elevation={0}
        onPress={() => toggleExpand(item.id)}
      >
        <Card.Title
          title={`Sotuv #${item.id}`}
          subtitle={date}
          right={(props) => (
            <View style={styles.headerRight}>
              <Text
                variant="titleMedium"
                style={{ fontWeight: "bold", marginRight: 4 }}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                ${(item.totalAmount || 0).toFixed(2)}
              </Text>
              {isExpanded ? (
                <ChevronUp size={20} color={theme.colors.onSurface} />
              ) : (
                <ChevronDown size={20} color={theme.colors.onSurface} />
              )}
            </View>
          )}
        />
        {isExpanded && (
          <Card.Content>
            <Divider style={{ marginVertical: 8 }} />
            <Text
              variant="labelLarge"
              style={{ color: theme.colors.primary, marginBottom: 8 }}
            >
              {item.shop?.name || "Noma'lum do'kon"}
            </Text>
            {item.items.map((subItem: any, idx: number) => (
              <View key={idx} style={styles.detailRow}>
                <Text style={{ flex: 1 }}>
                  {subItem.product?.name || "Mahsulot o'chirilgan"}
                </Text>
                <Text style={{ marginHorizontal: 8 }}>
                  {subItem.quantity || 0}x
                </Text>
                <Text style={{ fontWeight: "bold" }}>
                  ${((subItem.price || 0) * (subItem.quantity || 0)).toFixed(2)}
                </Text>
              </View>
            ))}
          </Card.Content>
        )}
      </Card>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top", "left", "right"]}
    >
      <Header
        title="Sotuvlar Tarixi"
        subtitle="Sotilgan mahsulotlar ro'yxati"
        leftComponent={
          <IconButton
            icon={() => (
              <ChevronLeft size={24} color={theme.colors.onSurface} />
            )}
            size={24}
            onPress={() => navigation.goBack()}
          />
        }
        rightComponent={
          <IconButton
            icon={() => <Trash2 size={20} color={theme.colors.error} />}
            mode="contained"
            containerColor={theme.colors.errorContainer}
            size={24}
            onPress={handleClearHistory}
          />
        }
      />

      {loading && !refreshing ? (
        <ActivityIndicator size="large" style={styles.loader} />
      ) : (
        <FlatList
          data={sales}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <History
                size={48}
                color={theme.colors.onSurfaceVariant}
                style={{ opacity: 0.5 }}
              />
              <Text
                variant="bodyLarge"
                style={{ marginTop: 16, color: theme.colors.onSurfaceVariant }}
              >
                Sotuvlar topilmadi
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 100 },
  card: { marginBottom: 12 },
  headerRight: { flexDirection: "row", alignItems: "center", marginRight: 8 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  loader: { marginTop: 50 },
  empty: { flex: 1, alignItems: "center", marginTop: 100 },
});

export default SalesHistoryScreen;
