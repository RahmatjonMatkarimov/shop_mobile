import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Text, useTheme, IconButton } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import { ChevronLeft } from "lucide-react-native";

interface HeaderProps {
  title: string;
  subtitle?: string;
  rightComponent?: React.ReactNode;
  leftComponent?: React.ReactNode;
  isBack?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  rightComponent,
  leftComponent,
  isBack,
}) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftContainer}>
        {isBack && (
          <IconButton
            icon={() => (
              <ChevronLeft color={theme.colors.onBackground} size={28} />
            )}
            onPress={handleBack}
            style={{ marginLeft: 0, marginRight: 4 }}
          />
        )}
        {leftComponent && <View style={styles.left}>{leftComponent}</View>}
        <View style={styles.textContainer}>
          <Text variant="titleLarge" style={styles.title}>
            {title}
          </Text>
          {subtitle && (
            <Text variant="bodyMedium" style={styles.subtitle}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightComponent && <View style={styles.right}>{rightComponent}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontWeight: "500",
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 2,
    opacity: 0.6,
  },
  right: {
    marginLeft: 16,
  },
  left: {
    marginRight: 8,
  },
});

export default Header;
