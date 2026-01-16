import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl, Alert, ActivityIndicator } from 'react-native';
import { Text, Card, Surface, useTheme, List, Divider, SegmentedButtons, Button } from 'react-native-paper';
import { statisticsService } from '../services/statistics.service';
import { saleService } from '../services/sale.service';
import { Package, TrendingDown, TrendingUp, ShoppingCart, DollarSign, Wallet, Star, LayoutGrid, Download, Trash2 } from 'lucide-react-native';
import { DashboardStats } from '../types';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

const DashboardScreen = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [topSelling, setTopSelling] = useState<any[]>([]);
  const [categoryStats, setCategoryStats] = useState<any[]>([]);
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  const docDir = FileSystem.documentDirectory || FileSystem.cacheDirectory || '';
  const writeString = FileSystem.writeAsStringAsync;

  const getDateRange = (p: string) => {
    const end = new Date();
    const start = new Date();
    if (p === 'today') start.setHours(0, 0, 0, 0);
    else if (p === 'week') start.setDate(end.getDate() - 7);
    else if (p === 'month') start.setMonth(end.getMonth() - 1);
    else if (p === 'year') start.setFullYear(end.getFullYear() - 1);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  };

  const loadData = async () => {
    try {
      const { startDate, endDate } = getDateRange(period);
      const [dashboardData, topData, catData] = await Promise.all([
        statisticsService.getDashboardStats(startDate, endDate),
        statisticsService.getTopSelling(),
        statisticsService.getCategoryStats()
      ]);
      setStats(dashboardData);
      setTopSelling(topData);
      setCategoryStats(catData);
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
            await writeString(fileUri, base64Data, { encoding: 'base64' });
        } else {
            throw new Error('Eksport funksiyasi mavjud emas');
        }
        
        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(fileUri);
        } else {
            Alert.alert('Xatolik', 'Sharing bu qurilmada mavjud emas');
        }
    } catch (error) {
        console.error('Export error', error);
        Alert.alert('Xatolik', 'Eksport qilishda xatolik yuz berdi');
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Tozalash',
      'Sotuv tarixini butunlay o\'chirib tashlamoqchimisiz? Bu amalni ortga qaytarib bo\'lmaydi.',
      [
        { text: 'Bekor qilish', style: 'cancel' },
        { 
          text: 'Tozalash', 
          style: 'destructive',
          onPress: async () => {
            try {
              await saleService.clearSales();
              loadData();
              Alert.alert('Muvaffaqiyat', 'Sotuv tarixi tozalandi');
            } catch (error) {
              Alert.alert('Xatolik', 'Tarixni tozalashda xatolik yuz berdi');
            }
          }
        }
      ]
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const StatCard = ({ title, value, icon: Icon, color, subtitle }: any) => (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={0}>
      <Card.Content style={styles.cardContent}>
        <View style={[styles.iconCircle, { backgroundColor: color + '15' }]}>
           <Icon color={color} size={22} strokeWidth={2.5} />
        </View>
        <Text variant="labelMedium" numberOfLines={1} style={[styles.statTitle, { color: theme.colors.onSurfaceVariant }]}>{title}</Text>
        <Text variant="headlineSmall" style={[styles.statValue, { color: theme.colors.onSurface }]} adjustsFontSizeToFit numberOfLines={1}>
          {typeof value === 'number' && (title.includes('Jami') || title.includes('Qarz')) ? `$${value.toFixed(0)}` : value}
        </Text>
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.content}>
        <View style={styles.headerRow}>
            <Text variant="displaySmall" style={[styles.welcome, { color: theme.colors.onSurface }]}>Sharh</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button 
                    mode="contained-tonal" 
                    onPress={handleExport}
                    icon={() => <Download size={18} color={theme.colors.primary} />}
                    style={{ borderRadius: 16 }}
                >
                    Excel
                </Button>
                <Button 
                    mode="contained-tonal" 
                    onPress={handleClearHistory}
                    icon={() => <Trash2 size={18} color={theme.colors.error} />}
                    style={{ borderRadius: 16, minWidth: 40 }}
                    labelStyle={{ display: 'none' }}
                >
                </Button>
            </View>
        </View>

        <Surface style={styles.tabSurface} elevation={0}>
            <SegmentedButtons
                value={period}
                onValueChange={setPeriod}
                buttons={[
                    { value: 'today', label: 'Bugun' },
                    { value: 'week', label: 'Hafta' },
                    { value: 'month', label: 'Oy' },
                    { value: 'year', label: 'Yil' },
                ]}
                style={styles.segmentedButtons}
                density="medium"
                theme={{ colors: { secondaryContainer: theme.colors.primary + '20', onSecondaryContainer: theme.colors.primary } }}
            />
        </Surface>
        
        <View style={styles.grid}>
          <StatCard title="Jami tushum" value={stats?.totalRevenue || 0} icon={Wallet} color={theme.colors.primary} />
          <StatCard title="Jami sotuvlar" value={stats?.totalSales || 0} icon={ShoppingCart} color={theme.colors.secondary} />
        </View>

        <View style={styles.grid}>
           <StatCard title="Mahsulotlar" value={stats?.totalProducts || 0} icon={Package} color="#f59e0b" />
           <StatCard title="Qarzlar" value={stats?.totalDebts || 0} icon={TrendingDown} color={theme.colors.error} />
        </View>

        {/* Top Selling Products List */}
        <View style={styles.sectionHeader}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Eng ko'p sotilganlar</Text>
          <Star size={20} color={theme.colors.primary} />
        </View>

        <Surface style={[styles.surfaceCard, { backgroundColor: theme.colors.surface }]} elevation={0}>
          {topSelling.length === 0 ? (
              <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>Ma'lumot mavjud emas</Text>
          ) : (
              topSelling.map((product, index) => (
                  <View key={product.id}>
                    <List.Item
                        title={product.name}
                        description={product.category?.name || 'Kategoriyasiz'}
                        left={props => <Text {...props} style={[styles.rankText, { color: theme.colors.onSurface }]}>{index + 1}</Text>}
                        right={() => (
                            <View style={[styles.soldBadge, { backgroundColor: theme.colors.surfaceVariant }]}>
                                <Text style={[styles.soldText, { color: theme.colors.onSurfaceVariant }]}>{product.soldQuantity} ta</Text>
                            </View>
                        )}
                        titleStyle={{ fontWeight: '700', color: theme.colors.onSurface }}
                        descriptionStyle={{ color: theme.colors.onSurfaceVariant }}
                    />
                    {index < topSelling.length - 1 && <Divider style={{ marginHorizontal: 16, opacity: 0.3 }} />}
                  </View>
              ))
          )}
        </Surface>

        {/* Categories Distribution */}
        <View style={styles.sectionHeader}>
            <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Kategoriyalar</Text>
            <LayoutGrid size={20} color={theme.colors.secondary} />
        </View>

        <Surface style={[styles.surfaceCard, { backgroundColor: theme.colors.surface }]} elevation={0}>
            <View style={{ padding: 16 }}>
                {categoryStats.length === 0 ? (
                    <Text style={styles.emptyText}>Ma'lumot mavjud emas</Text>
                ) : (
                    categoryStats.map((cat, index) => (
                        <View key={cat.id} style={{ marginBottom: index < categoryStats.length - 1 ? 16 : 0 }}>
                            <View style={styles.categoryInfo}>
                                <Text variant="bodyMedium" style={{ fontWeight: '600', color: theme.colors.onSurface }}>{cat.name}</Text>
                                <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>{cat.productCount} ta</Text>
                            </View>
                            <View style={[styles.progressBar, { backgroundColor: theme.colors.surfaceVariant }]}>
                                <View 
                                    style={[
                                        styles.progressFill, 
                                        { 
                                            backgroundColor: theme.colors.primary,
                                            width: `${Math.min(100, (cat.productCount / (stats?.totalProducts || 1)) * 100)}%` 
                                        }
                                    ]} 
                                />
                            </View>
                        </View>
                    ))
                )}
            </View>
        </Surface>

        <View style={styles.sectionHeader}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>So'nggi amallar</Text>
          <TrendingUp size={20} color={theme.colors.primary} />
        </View>

        <Surface style={[styles.surfaceCard, { backgroundColor: theme.colors.surface }]} elevation={0}>
          {stats?.recentSales.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>Hozircha sotuvlar yo'q</Text>
          ) : (
            stats?.recentSales.map((sale, index) => (
              <View key={sale.id}>
                <List.Item
                  title={`Sotuv #${sale.id}`}
                  description={new Date(sale.createdAt).toLocaleDateString()}
                  left={props => <View style={[styles.listIcon, { backgroundColor: theme.colors.primary + '10' }]}><List.Icon {...props} icon="cart-outline" color={theme.colors.primary} /></View>}
                  right={() => <Text style={styles.recentAmount}>+${sale.totalAmount.toFixed(0)}</Text>}
                  titleStyle={{ fontWeight: '700', color: theme.colors.onSurface }}
                  descriptionStyle={{ color: theme.colors.onSurfaceVariant }}
                />
                {index < stats.recentSales.length - 1 && <Divider style={{ marginHorizontal: 16, opacity: 0.3 }} />}
              </View>
            ))
          )}
        </Surface>

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 24 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  welcome: { fontWeight: '900', letterSpacing: -1 },
  grid: { 
    flexDirection: 'row', 
    gap: 12, 
    marginBottom: 12,
  },
  card: { 
    flex: 1, 
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  cardContent: {
    padding: 16,
    alignItems: 'flex-start',
  },
  statTitle: { 
    marginTop: 12,
    fontWeight: '700',
    opacity: 0.8
  },
  statValue: { 
    fontWeight: '900', 
    marginTop: 4,
  },
  iconCircle: { 
    width: 44, 
    height: 44, 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center', 
  },
  tabSurface: {
    backgroundColor: 'transparent',
    marginBottom: 24,
  },
  segmentedButtons: {
    backgroundColor: 'transparent',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: { fontWeight: '900', letterSpacing: -0.5 },
  surfaceCard: { 
    borderRadius: 24, 
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  listIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  recentAmount: { fontWeight: '800', alignSelf: 'center', fontSize: 17, color: '#10b981' },
  rankText: {
    fontSize: 18,
    fontWeight: 'bold',
    opacity: 0.2,
    paddingLeft: 16,
    alignSelf: 'center'
  },
  soldBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'center',
    marginRight: 8
  },
  soldText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: 4
  },
  emptyText: {
    padding: 32,
    textAlign: 'center',
    color: '#64748b',
    opacity: 0.6,
  },
});

export default DashboardScreen;
