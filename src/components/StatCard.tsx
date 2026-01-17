import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { Surface, Text, useTheme } from "react-native-paper";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: any;
  // We keep 'colors' prop for backward compatibility or use the first color as accent
  colors?: string[];
  style?: ViewStyle;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  colors,
  style,
}) => {
  const theme = useTheme();
  const accentColor = colors?.[0] || theme.colors.primary;

  return (
    <Surface
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
        },
        style,
      ]}
      elevation={0}
    >
      <View style={styles.content}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
        >
          <Icon size={24} color={accentColor} />
        </View>
        <View>
          <Text
            variant="labelMedium"
            style={{ color: theme.colors.onSurfaceVariant, marginBottom: 2 }}
          >
            {title}
          </Text>
          <Text
            variant="headlineSmall"
            style={{ color: theme.colors.onSurface, fontWeight: "700" }}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {value}
          </Text>
        </View>
      </View>
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    padding: 16,
    justifyContent: "center",
  },
  content: {
    gap: 12,
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
});

export default StatCard;
