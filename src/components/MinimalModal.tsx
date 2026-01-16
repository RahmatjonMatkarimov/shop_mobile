import React from "react";
import {
  Modal,
  StyleSheet,
  View,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  ViewStyle,
} from "react-native";
import { Surface, Text, IconButton, useTheme } from "react-native-paper";
import { X } from "lucide-react-native";

interface MinimalModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  contentStyle?: ViewStyle;
  maxWidth?: number;
}

const MinimalModal: React.FC<MinimalModalProps> = ({
  visible,
  onClose,
  title,
  subtitle,
  children,
  contentStyle,
  maxWidth = 400,
}) => {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <Surface
          style={[
            styles.container,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
              maxWidth,
            },
          ]}
          elevation={4}
        >
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text
                variant="headlineSmall"
                style={{
                  fontWeight: "700",
                  color: theme.colors.onSurface,
                }}
              >
                {title}
              </Text>
              {subtitle && (
                <Text
                  variant="bodyMedium"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    marginTop: 4,
                  }}
                >
                  {subtitle}
                </Text>
              )}
            </View>
            <IconButton
              icon={() => <X size={24} color={theme.colors.onSurface} />}
              onPress={onClose}
              size={24}
              style={styles.closeButton}
            />
          </View>

          <View style={[styles.content, contentStyle]}>{children}</View>
        </Surface>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  headerContent: {
    flex: 1,
    paddingRight: 16,
  },
  closeButton: {
    margin: 0,
    marginTop: -4,
    marginRight: -12,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
});

export default MinimalModal;
