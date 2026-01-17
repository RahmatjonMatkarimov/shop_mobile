import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Text,
  Card,
  FAB,
  Portal,
  TextInput,
  Button,
  IconButton,
  useTheme,
  Avatar,
} from "react-native-paper";
import { CustomColors } from "../theme";
import { categoryService } from "../services/category.service";
import { Category } from "../types";
import { Folder, Edit2, Trash2, ChevronRight } from "lucide-react-native";
import MinimalModal from "../components/MinimalModal";
import Header from "../components/Header";

import { useSafeAreaInsets } from "react-native-safe-area-context";

const CategoriesScreen = (props: any) => {
  const insets = useSafeAreaInsets();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "" });
  const theme = useTheme();

  const fetchData = async () => {
    try {
      const cats = await categoryService.getCategories();
      setCategories(cats);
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

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleSave = async () => {
    if (!form.name) return;
    try {
      if (editId) {
        await categoryService.updateCategory(editId, form);
      } else {
        await categoryService.createCategory(form);
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      Alert.alert("Xatolik", "Kategoriyani saqlashda xatolik yuz berdi");
    }
  };

  const openEdit = (cat: Category) => {
    setEditId(cat.id);
    setForm({ name: cat.name });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Alert.alert("O'chirish", "Ishonchingiz komilmi?", [
      { text: "Bekor qilish", style: "cancel" },
      {
        text: "O'chirish",
        onPress: async () => {
          await categoryService.deleteCategory(id);
          fetchData();
        },
        style: "destructive",
      },
    ]);
  };

  const getRandomColor = (name: string) => {
    const isDark = theme.dark;
    const semanticColors = CustomColors[isDark ? "dark" : "light"];

    const colors = [
      theme.colors.primary,
      theme.colors.secondary,
      theme.colors.error,
      semanticColors.warning,
      semanticColors.success,
    ];
    return colors[name.length % colors.length];
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top", "left", "right"]}
    >
      <Header
        title="Kategoriyalar"
        subtitle="Mahsulot kategoriyalari"
        isBack={(props.navigation as any)?.canGoBack?.()}
      />

      {loading ? (
        <ActivityIndicator
          size="large"
          style={styles.loader}
          color={theme.colors.primary}
        />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <Card
              style={[
                styles.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.outlineVariant,
                  borderWidth: 1,
                },
              ]}
              elevation={0}
              onPress={() =>
                (props as any).navigation.navigate("CategoryProducts", {
                  categoryId: item.id,
                  categoryName: item.name,
                })
              }
            >
              <View style={styles.cardContent}>
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: getRandomColor(item.name) + "15" },
                  ]}
                >
                  <Folder size={24} color={getRandomColor(item.name)} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
                    {item.name}
                  </Text>
                  <Text variant="bodySmall" style={{ opacity: 0.5 }}>
                    ID: {item.id}
                  </Text>
                </View>

                <View style={styles.actions}>
                  <IconButton
                    icon={() => (
                      <Edit2 size={18} color={theme.colors.primary} />
                    )}
                    size={20}
                    style={{ margin: 0 }}
                    onPress={() => openEdit(item)}
                  />
                  <IconButton
                    icon={() => <Trash2 size={18} color={theme.colors.error} />}
                    size={20}
                    style={{ margin: 0 }}
                    onPress={() => handleDelete(item.id)}
                  />
                </View>
              </View>
            </Card>
          )}
        />
      )}

      <MinimalModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={editId ? "Kategoriyani tahrirlash" : "Yangi kategoriya"}
      >
        <View>
          <TextInput
            label="Kategoriya nomi"
            value={form.name}
            onChangeText={(t) => setForm({ ...form, name: t })}
            style={styles.input}
            mode="outlined"
            autoFocus
          />

          <View style={styles.modalActions}>
            <Button onPress={() => setModalVisible(false)} style={{ flex: 1 }}>
              Bekor qilish
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              style={{ flex: 1 }}
              contentStyle={{ height: 48 }}
            >
              Saqlash
            </Button>
          </View>
        </View>
      </MinimalModal>

      <FAB
        icon="plus"
        style={[
          styles.fab,
          {
            backgroundColor: theme.colors.primary,
            bottom: Math.max(20, insets.bottom - 16),
          },
        ]}
        color="white"
        onPress={() => {
          setEditId(null);
          setForm({ name: "" });
          setModalVisible(true);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 8, paddingTop: 18 },
  list: { paddingHorizontal: 8, paddingBottom: 80, paddingTop: 4 },
  card: { marginBottom: 8, borderRadius: 16 },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  actions: { flexDirection: "row" },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 20,
    borderRadius: 16,
  },
  modal: { padding: 24, margin: 20, borderRadius: 24 },
  modalTitle: { marginBottom: 24, textAlign: "center", fontWeight: "bold" },
  input: { marginBottom: 24, backgroundColor: "transparent" },
  loader: { marginTop: 50 },
  modalActions: { flexDirection: "row", gap: 12 },
});

export default CategoriesScreen;
