import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Card, Button, Chip, useTheme, FAB, Portal, Modal, TextInput, Divider, Menu } from 'react-native-paper';
import { debtService } from '../services/debt.service';
import { shopService } from '../services/shop.service';
import { Debt, Shop } from '../types';
import { UserPlus, Banknote, X } from 'lucide-react-native';

const DebtsScreen = () => {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  // Add Debt Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    amount: '',
    description: '',
    shopId: 0
  });
  const [shopMenuVisible, setShopMenuVisible] = useState(false);

  // Payment Modal State
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [payAmount, setPayAmount] = useState('');

  const fetchData = async () => {
    try {
      const [d, s] = await Promise.all([
        debtService.getDebts(),
        shopService.getShops()
      ]);
      setDebts(d);
      setShops(s);
      if (s.length > 0 && form.shopId === 0) {
        setForm(prev => ({ ...prev, shopId: s[0].id }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddDebt = async () => {
    if (!form.customerName || !form.amount || !form.shopId) {
      Alert.alert('Xatolik', 'Iltimos, barcha maydonlarni to\'ldiring');
      return;
    }
    try {
      await debtService.createDebt({
        customerName: form.customerName,
        amount: parseFloat(form.amount),
        description: form.description,
        shopId: form.shopId
      });
      setModalVisible(false);
      setForm({ customerName: '', amount: '', description: '', shopId: shops[0]?.id || 0 });
      fetchData();
    } catch (error) {
      Alert.alert('Xatolik', 'Qarzni qo\'shishda xatolik yuz berdi');
    }
  };

  const openPayModal = (debt: Debt) => {
    setSelectedDebt(debt);
    setPayAmount(debt.amount.toString());
    setPayModalVisible(true);
  };

  const handlePay = async () => {
    if (!selectedDebt || !payAmount) return;
    try {
      await debtService.markAsPaid(selectedDebt.id, parseFloat(payAmount));
      setPayModalVisible(false);
      Alert.alert('Muvaffaqiyatli', 'To\'lov amalga oshirildi');
      fetchData();
    } catch (error) {
      Alert.alert('Xatolik', 'To\'lovda xatolik yuz berdi');
    }
  };

  const renderItem = ({ item }: { item: Debt }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.header}>
            <View>
                <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>{item.customerName}</Text>
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>{item.shop?.name}</Text>
            </View>
          <Chip 
            selectedColor={item.isPaid ? 'green' : theme.colors.error}
            style={{ backgroundColor: item.isPaid ? '#e8f5e9' : '#ffebee' }}
            textStyle={{ fontSize: 12 }}
          >
            {item.isPaid ? 'To\'langan' : 'To\'lanmagan'}
          </Chip>
        </View>
        <Divider style={{ marginVertical: 8 }} />
        <View style={styles.amountContainer}>
            <Banknote size={20} color={theme.colors.error} />
            <Text 
                variant="headlineSmall" 
                style={[styles.amount, { color: theme.colors.error }]}
                numberOfLines={1}
                adjustsFontSizeToFit
            >
                ${item.amount.toFixed(2)}
            </Text>
        </View>
        {item.description && (
          <Text variant="bodyMedium" style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>{item.description}</Text>
        )}
        {!item.isPaid && (
          <Button 
            mode="contained-tonal" 
            onPress={() => openPayModal(item)}
            style={styles.button}
            icon="cash"
          >
            To'lovni amalga oshirish
          </Button>
        )}
      </Card.Content>
    </Card>
  );

  const selectedShopName = shops.find(s => s.id === form.shopId)?.name || 'Do\'konni tanlang';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading && !refreshing ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : (
        <FlatList
          data={debts}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchData(); }}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={[styles.empty, { color: theme.colors.onSurfaceVariant }]}>Qarzlar topilmadi</Text>
            </View>
          }
        />
      )}

      <Portal>
        {/* Add Debt Modal */}
        <Modal 
            visible={modalVisible} 
            onDismiss={() => setModalVisible(false)} 
            contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView>
                <View style={styles.modalHeader}>
                    <Text variant="titleLarge" style={{ fontWeight: 'bold' }}>Yangi qarz</Text>
                    <IconButton icon={() => <X size={24} />} onPress={() => setModalVisible(false)} />
                </View>
                
                <TextInput label="Mijoz ismi *" value={form.customerName} onChangeText={t => setForm({...form, customerName: t})} style={styles.input} mode="outlined" />
                <TextInput label="Summa *" value={form.amount} onChangeText={t => setForm({...form, amount: t})} style={styles.input} keyboardType="numeric" mode="outlined" left={<TextInput.Icon icon="currency-usd" />} />
                <TextInput label="Tavsif" value={form.description} onChangeText={t => setForm({...form, description: t})} style={styles.input} mode="outlined" multiline numberOfLines={3} />
                
                <Text variant="labelLarge" style={styles.label}>Do'kon *</Text>
                <Menu
                    visible={shopMenuVisible}
                    onDismiss={() => setShopMenuVisible(false)}
                    anchor={<Button mode="outlined" onPress={() => setShopMenuVisible(true)} style={styles.menuAnchor}>{selectedShopName}</Button>}
                >
                    {shops.map(s => <Menu.Item key={s.id} onPress={() => { setForm({...form, shopId: s.id}); setShopMenuVisible(false); }} title={s.name} />)}
                </Menu>

                <Button mode="contained" onPress={handleAddDebt} style={styles.saveBtn} contentStyle={{ height: 50 }}>
                    Qarzni qo'shish
                </Button>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>

        {/* Payment Modal */}
        <Modal 
            visible={payModalVisible} 
            onDismiss={() => setPayModalVisible(false)} 
            contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
            <Text variant="titleLarge" style={styles.modalTitle}>To'lovni amalga oshirish</Text>
            <Text variant="bodyMedium" style={{ marginBottom: 16 }}>Mijoz: {selectedDebt?.customerName}</Text>
            <TextInput 
                label="To'lov summasi" 
                value={payAmount} 
                onChangeText={setPayAmount} 
                keyboardType="numeric" 
                mode="outlined" 
                style={styles.input}
            />
            <Button mode="contained" onPress={handlePay} style={styles.saveBtn}>
                To'lovni tasdiqlash
            </Button>
        </Modal>
      </Portal>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="white"
        onPress={() => setModalVisible(true)}
      />
    </View>
  );
};

// Internal Import for missing component
import { IconButton } from 'react-native-paper';

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 80 },
  card: { marginBottom: 12, borderRadius: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  amountContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  amount: { fontWeight: 'bold', flex: 1 },
  description: { marginBottom: 12, opacity: 0.7, fontSize: 13 },
  button: { marginTop: 8, borderRadius: 8 },
  loader: { marginTop: 50 },
  emptyContainer: { marginTop: 100, alignItems: 'center' },
  empty: { textAlign: 'center' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, borderRadius: 30 },
  modal: { padding: 20, margin: 20, borderRadius: 12, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { marginBottom: 16, fontWeight: 'bold' },
  input: { marginBottom: 12 },
  label: { marginBottom: 4, marginTop: 8 },
  menuAnchor: { marginBottom: 12 },
  saveBtn: { marginTop: 8, borderRadius: 12 }
});

export default DebtsScreen;
