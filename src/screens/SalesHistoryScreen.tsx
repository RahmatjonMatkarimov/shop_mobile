import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { Text, Card, List, Divider, useTheme, Surface } from 'react-native-paper';
import { saleService } from '../services/sale.service';
import { ChevronDown, ChevronUp, History } from 'lucide-react-native';

const SalesHistoryScreen = () => {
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

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const renderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedId === item.id;
    const date = new Date(item.createdAt).toLocaleString();

    return (
      <Card style={styles.card} onPress={() => toggleExpand(item.id)}>
        <Card.Title
          title={`Sotuv #${item.id}`}
          subtitle={date}
          right={(props) => (
            <View style={styles.headerRight}>
              <Text 
                variant="titleMedium" 
                style={{ fontWeight: 'bold', marginRight: 4 }}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                ${(item.totalAmount || 0).toFixed(2)}
              </Text>
              {isExpanded ? <ChevronUp size={20} color={theme.colors.onSurface} /> : <ChevronDown size={20} color={theme.colors.onSurface} />}
            </View>
          )}
        />
        {isExpanded && (
          <Card.Content>
            <Divider style={{ marginVertical: 8 }} />
            <Text variant="labelLarge" style={{ color: theme.colors.primary, marginBottom: 8 }}>
              {item.shop?.name || 'Noma\'lum do\'kon'}
            </Text>
            {item.items.map((subItem: any, idx: number) => (
              <View key={idx} style={styles.detailRow}>
                <Text style={{ flex: 1 }}>{subItem.product?.name || 'Mahsulot o\'chirilgan'}</Text>
                <Text style={{ marginHorizontal: 8 }}>{subItem.quantity || 0}x</Text>
                <Text style={{ fontWeight: 'bold' }}>${((subItem.price || 0) * (subItem.quantity || 0)).toFixed(2)}</Text>
              </View>
            ))}
          </Card.Content>
        )}
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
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
              <History size={48} color={theme.colors.onSurfaceVariant} style={{ opacity: 0.5 }} />
              <Text variant="bodyLarge" style={{ marginTop: 16, color: theme.colors.onSurfaceVariant }}>
                Sotuvlar topilmadi
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16 },
  card: { marginBottom: 12 },
  headerRight: { flexDirection: 'row', alignItems: 'center', marginRight: 8 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  loader: { marginTop: 50 },
  empty: { flex: 1, alignItems: 'center', marginTop: 100 },
});

export default SalesHistoryScreen;
