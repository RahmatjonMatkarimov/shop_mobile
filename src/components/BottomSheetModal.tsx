import React, { useCallback, useMemo, useRef } from "react";
import { View, StyleSheet, ScrollView, Platform } from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { Text, IconButton, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

const AppBottomSheet: React.FC<Props> = ({
  visible,
  onClose,
  title,
  children,
}) => {
  const sheetRef = useRef<BottomSheet>(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const snapPoints = useMemo(() => ["40%", "85%"], []);

  React.useEffect(() => {
    if (visible) {
      sheetRef.current?.snapToIndex(1);
    } else {
      sheetRef.current?.close();
    }
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    []
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onClose={onClose}
      backgroundStyle={{
        backgroundColor: theme.colors.surface,
      }}
      handleIndicatorStyle={{
        backgroundColor: theme.colors.outline,
      }}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <Text variant="titleLarge" style={styles.title}>
          {title}
        </Text>
        <IconButton icon="close" onPress={onClose} />
      </View>

      {/* CONTENT */}
      <BottomSheetScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </BottomSheetScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  title: {
    flex: 1,
    fontWeight: "700",
  },
});

export default AppBottomSheet;
