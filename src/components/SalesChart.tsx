import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { CustomColors } from "../theme";

interface ChartItem {
  label: string;
  revenue?: number;
  profit?: number;
  expense?: number;
  products?: number;
  debts?: number;
}

interface SalesChartProps {
  data: ChartItem[];
  title?: string;
  metric?: "money" | "products" | "debts";
}

const SalesChart: React.FC<SalesChartProps> = ({
  data,
  title,
  metric = "money",
}) => {
  const theme = useTheme();
  const colors = CustomColors[theme.dark ? "dark" : "light"];

  if (!data || data.length === 0) return null;

  const getVal = (item: ChartItem) => {
    if (metric === "products") return item.products || 0;
    if (metric === "debts") return item.debts || 0;
    return item.revenue || 0;
  };

  const getSubVal1 = (item: ChartItem) => {
    if (metric === "money") return item.profit || 0;
    return 0;
  };

  const getSubVal2 = (item: ChartItem) => {
    if (metric === "money") return item.expense || 0;
    return getVal(item);
  };

  const maxVal = Math.max(...data.map((d) => getVal(d)), 1);
  const chartHeight = 150;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceVariant,
          borderColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.header}>
        {title && (
          <Text variant="titleMedium" style={styles.title}>
            {title}
          </Text>
        )}
        <View style={styles.legend}>
          {metric === "money" ? (
            <>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendColor,
                    { backgroundColor: colors.success },
                  ]}
                />
                <Text style={styles.legendText}>Foyda</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendColor,
                    { backgroundColor: theme.colors.error },
                  ]}
                />
                <Text style={styles.legendText}>Xarajat</Text>
              </View>
            </>
          ) : (
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: theme.colors.primary },
                ]}
              />
              <Text style={styles.legendText}>
                {metric === "products" ? "Mahsulotlar" : "Qarzlar"}
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.chartWrapper, { height: chartHeight + 40 }]}>
        <View style={styles.barsContainer}>
          {data.map((item, index) => {
            const val = getVal(item);
            const p1 = getSubVal1(item);
            const p2 = getSubVal2(item);

            const h1 = (p1 / maxVal) * chartHeight;
            const h2 = (p2 / maxVal) * chartHeight;
            const mainH = (val / maxVal) * chartHeight;

            return (
              <View key={index} style={styles.barColumn}>
                <View
                  style={[
                    styles.barBack,
                    {
                      backgroundColor: theme.dark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.05)",
                    },
                  ]}
                >
                  {metric === "money" ? (
                    <>
                      {/* Expense */}
                      <View
                        style={[
                          styles.barFill,
                          {
                            height: Math.max(h2, 0),
                            backgroundColor: theme.colors.error,
                            borderTopLeftRadius: p1 > 0 ? 0 : 4,
                            borderTopRightRadius: p1 > 0 ? 0 : 4,
                            borderBottomLeftRadius: 4,
                            borderBottomRightRadius: 4,
                          },
                        ]}
                      />
                      {/* Profit */}
                      <View
                        style={[
                          styles.barFill,
                          {
                            height: Math.max(h1, 0),
                            backgroundColor: colors.success,
                            borderTopLeftRadius: 4,
                            borderTopRightRadius: 4,
                          },
                        ]}
                      />
                    </>
                  ) : (
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: Math.max(mainH, 0),
                          backgroundColor: theme.colors.primary,
                          borderRadius: 4,
                        },
                      ]}
                    />
                  )}
                </View>
                <Text variant="labelSmall" style={styles.monthText}>
                  {item.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    padding: 16,
    // backgroundColor handled inline or removed to use transparent/theme
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(128,128,128, 0.1)",
  },
  title: { fontWeight: "bold" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  legend: { flexDirection: "row", gap: 12 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendColor: { width: 10, height: 10, borderRadius: 2 },
  legendText: { fontSize: 10, opacity: 0.7 },
  chartWrapper: { flexDirection: "row" },
  barsContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  barColumn: { alignItems: "center", flex: 1 },
  barBack: {
    width: 10,
    height: 150,
    borderRadius: 4,
    justifyContent: "flex-end",
    overflow: "hidden",
    // backgroundColor handled inline
  },
  barFill: { width: "100%" },
  monthText: { marginTop: 8, fontSize: 8, opacity: 0.6 },
});

export default SalesChart;
