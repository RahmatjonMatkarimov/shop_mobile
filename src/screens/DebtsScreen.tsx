import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Text,
  Card,
  Button,
  Chip,
  useTheme,
  FAB,
  Portal,
  TextInput,
  Divider,
  Menu,
  IconButton,
  SegmentedButtons,
} from "react-native-paper";
import { CustomColors } from "../theme";
import { formatCurrency } from "../utils/format";
import { debtService } from "../services/debt.service";
import { Debt } from "../types";
import { UserPlus, Banknote, X, Pencil, Trash2 } from "lucide-react-native";
import MinimalModal from "../components/MinimalModal";
import Header from "../components/Header";

const DebtsScreen = (props: any) => {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("unpaid");
  const [searchQuery, setSearchQuery] = useState("");
  const theme = useTheme();

  const filteredDebts = debts.filter((d) => {
    const matchesSearch = d.customerName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === "paid") return d.isPaid || d.amount === 0;
    if (filter === "unpaid") return !d.isPaid && d.amount > 0;
    return true;
  });

  // Add Debt Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [form, setForm] = useState({
    customerName: "",
    amount: "",
    description: "",
  });

  // Payment Modal State
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [payAmount, setPayAmount] = useState("");

  const fetchData = async () => {
    try {
      const d = await debtService.getDebts();
      setDebts(d);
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

  const handleSaveDebt = async () => {
    if (!form.customerName || !form.amount) {
      Alert.alert("Xatolik", "Iltimos, barcha maydonlarni to'ldiring");
      return;
    }
    try {
      if (editingDebt) {
        await debtService.updateDebt(editingDebt.id, {
          customerName: form.customerName,
          amount: parseFloat(form.amount),
          description: form.description,
        });
        Alert.alert("Muvaffaqiyatli", "Qarz tahrirlandi");
      } else {
        await debtService.createDebt({
          customerName: form.customerName,
          amount: parseFloat(form.amount),
          description: form.description,
        });
        Alert.alert("Muvaffaqiyatli", "Qarz qo'shildi");
      }
      setModalVisible(false);
      setForm({ customerName: "", amount: "", description: "" });
      setEditingDebt(null);
      fetchData();
    } catch (error) {
      Alert.alert("Xatolik", "Amaliyotda xatolik yuz berdi");
    }
  };

  const openEditModal = (debt: Debt) => {
    setEditingDebt(debt);
    setForm({
      customerName: debt.customerName,
      amount: debt.amount.toString(),
      description: debt.description || "",
    });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Alert.alert("O'chirish", "Haqiqatan ham bu qarzni o'chirmoqchimisiz?", [
      { text: "Bekor qilish", style: "cancel" },
      {
        text: "O'chirish",
        style: "destructive",
        onPress: async () => {
          try {
            await debtService.deleteDebt(id);
            fetchData();
          } catch (error) {
            Alert.alert("Xatolik", "O'chirishda xatolik yuz berdi");
          }
        },
      },
    ]);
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
      Alert.alert("Muvaffaqiyatli", "To'lov amalga oshirildi");
      fetchData();
    } catch (error) {
      Alert.alert("Xatolik", "To'lovda xatolik yuz berdi");
    }
  };

  const renderItem = ({ item }: { item: Debt }) => (
    <Card
      style={[
        styles.card,
        { borderColor: theme.colors.outlineVariant, borderWidth: 1 },
      ]}
      elevation={0}
    >
      <Card.Content>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
              {item.customerName}
            </Text>
            <Chip
              selectedColor={
                item.isPaid
                  ? CustomColors[theme.dark ? "dark" : "light"].success
                  : theme.colors.error
              }
              style={{
                backgroundColor: item.isPaid
                  ? theme.dark
                    ? CustomColors.dark.success + "20"
                    : "#e8f5e9"
                  : theme.colors.errorContainer,
                alignSelf: "flex-start",
                marginTop: 4,
              }}
              textStyle={{ fontSize: 12 }}
            >
              {item.isPaid ? "To'langan" : "To'lanmagan"}
            </Chip>
          </View>
          <View style={{ flexDirection: "row" }}>
            <IconButton
              icon={() => <Pencil size={20} color={theme.colors.primary} />}
              size={20}
              onPress={() => openEditModal(item)}
            />
            <IconButton
              icon={() => <Trash2 size={20} color={theme.colors.error} />}
              size={20}
              onPress={() => handleDelete(item.id)}
            />
          </View>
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
            {formatCurrency(item.amount)}
          </Text>
        </View>
        {item.description && (
          <Text
            variant="bodyMedium"
            style={[
              styles.description,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {item.description}
          </Text>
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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {loading && !refreshing ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : (
        <View style={{ flex: 1 }}>
          <View style={{ padding: 16, paddingBottom: 0 }}>
            <TextInput
              placeholder="Mijozni qidirish"
              value={searchQuery}
              onChangeText={setSearchQuery}
              mode="outlined"
              style={{
                marginBottom: 12,
                backgroundColor: theme.colors.surface,
              }}
              left={<TextInput.Icon icon="magnify" />}
            />
            <SegmentedButtons
              value={filter}
              onValueChange={setFilter}
              buttons={[
                { value: "all", label: "Barchasi" },
                { value: "unpaid", label: "To'lanmagan" },
                { value: "paid", label: "To'langan" },
              ]}
            />
          </View>
          <FlatList
            data={filteredDebts}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchData();
            }}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text
                  style={[
                    styles.empty,
                    { color: theme.colors.onSurfaceVariant },
                  ]}
                >
                  Qarzlar topilmadi
                </Text>
              </View>
            }
          />
        </View>
      )}

      <Portal>
        {/* Add Debt Modal */}
        <MinimalModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          title={editingDebt ? "Qarzni tahrirlash" : "Yangi qarz"}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View>
              <TextInput
                label="Mijoz ismi *"
                value={form.customerName}
                onChangeText={(t) => setForm({ ...form, customerName: t })}
                style={styles.input}
                mode="outlined"
              />
              <TextInput
                label="Summa *"
                value={form.amount}
                onChangeText={(t) => setForm({ ...form, amount: t })}
                style={styles.input}
                keyboardType="numeric"
                mode="outlined"
                left={<TextInput.Icon icon="currency-usd" />}
              />
              <TextInput
                label="Tavsif"
                value={form.description}
                onChangeText={(t) => setForm({ ...form, description: t })}
                style={styles.input}
                mode="outlined"
                multiline
                numberOfLines={3}
              />

              <Button
                mode="contained"
                onPress={handleSaveDebt}
                style={styles.saveBtn}
                contentStyle={{ height: 50 }}
              >
                {editingDebt ? "Saqlash" : "Qarzni qo'shish"}
              </Button>
            </View>
          </KeyboardAvoidingView>
        </MinimalModal>

        {/* Payment Modal */}
        <MinimalModal
          visible={payModalVisible}
          onClose={() => setPayModalVisible(false)}
          title="To'lovni amalga oshirish"
        >
          <View>
            <Text variant="bodyMedium" style={{ marginBottom: 16 }}>
              Mijoz: {selectedDebt?.customerName}
            </Text>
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
          </View>
        </MinimalModal>
      </Portal>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="white"
        onPress={() => {
          setEditingDebt(null);
          setForm({ customerName: "", amount: "", description: "" });
          setModalVisible(true);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 80 },
  card: { marginBottom: 12, borderRadius: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  amount: { fontWeight: "bold", flex: 1 },
  description: { marginBottom: 12, opacity: 0.7, fontSize: 13 },
  button: { marginTop: 8, borderRadius: 8 },
  loader: { marginTop: 50 },
  emptyContainer: { marginTop: 100, alignItems: "center" },
  empty: { textAlign: "center" },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  modal: { padding: 20, margin: 20, borderRadius: 12, maxHeight: "80%" },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: { marginBottom: 16, fontWeight: "bold" },
  input: { marginBottom: 12 },
  label: { marginBottom: 4, marginTop: 8 },
  menuAnchor: { marginBottom: 12 },
  saveBtn: { marginTop: 8, borderRadius: 12 },
});

export default DebtsScreen;
