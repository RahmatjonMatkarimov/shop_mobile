import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  Modal,
  Animated,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { IconButton, Button } from "react-native-paper";

interface BarcodeScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void;
  closeOnScan?: boolean;
  scanResult?: { success: boolean; message: string; timestamp: number } | null;
}

const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  visible,
  onClose,
  onScan,
  closeOnScan = true,
  scanResult,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);
  const [lastScanned, setLastScanned] = useState<string | null>(null);

  const toastAnim = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    if (visible && (!permission || !permission.granted)) {
      requestPermission();
    }
    if (visible) {
      setScanned(false);
      setLastScanned(null);
      Keyboard.dismiss();
    }
  }, [visible, permission]);

  useEffect(() => {
    if (scanResult) {
      showToast();
    }
  }, [scanResult]);

  const showToast = () => {
    Animated.sequence([
      Animated.timing(toastAnim, {
        toValue: 60,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(toastAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;

    // Prevent scanning the same barcode multiple times within a short period
    if (!closeOnScan && data === lastScanned) {
      return;
    }

    setScanned(true);
    setLastScanned(data);
    onScan(data);

    if (closeOnScan) {
      onClose();
    } else {
      // Reset scanner after a short delay to allow next scan
      setTimeout(() => {
        setScanned(false);
        // Clear last scanned after some time or keep it to prevent immediate double scan
        setTimeout(() => setLastScanned(null), 2000);
      }, 1500);
    }
  };

  if (!permission) {
    return null; // Requesting permission
  }

  if (!permission.granted) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.nativeOverlay}>
          <View style={styles.errorModal}>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
              <Text style={styles.errorText}>
                Kameraga ruxsat berilmagan. Sozlamalardan kameraga ruxsat
                bering.
              </Text>
              <Button mode="contained" onPress={() => requestPermission()}>
                Ruxsat berish
              </Button>
              <Button mode="text" onPress={onClose} style={{ marginTop: 8 }}>
                Yopish
              </Button>
            </KeyboardAvoidingView>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.nativeOverlay}>
        <View style={styles.scannerContainer}>
          <CameraView
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            enableTorch={torch}
            barcodeScannerSettings={{
              barcodeTypes: [
                "qr",
                "ean13",
                "ean8",
                "code128",
                "code39",
                "upc_a",
                "upc_e",
              ],
            }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.overlay}>
            <View style={styles.unfocusedContainer}></View>
            <View style={styles.middleContainer}>
              <View style={styles.unfocusedContainer}></View>
              <View style={styles.focusedContainer}></View>
              <View style={styles.unfocusedContainer}></View>
            </View>
            <View style={styles.unfocusedContainer}></View>
          </View>

          <IconButton
            icon="close"
            iconColor="white"
            size={30}
            onPress={onClose}
            style={styles.closeButton}
          />
          <IconButton
            icon={torch ? "flash" : "flash-off"}
            iconColor="white"
            size={30}
            onPress={() => setTorch(!torch)}
            style={styles.torchButton}
          />

          <Animated.View
            style={[styles.toast, { transform: [{ translateY: toastAnim }] }]}
          >
            <View
              style={[
                styles.toastContent,
                {
                  backgroundColor: scanResult?.success ? "#4caf50" : "#f44336",
                },
              ]}
            >
              <Text style={styles.toastText}>{scanResult?.message}</Text>
            </View>
          </Animated.View>

          <Text style={styles.hint}>
            Shtrix-kodni kvadrat markaziga joylashtiring
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  nativeOverlay: {
    flex: 1,
    backgroundColor: "black",
  },
  modal: { margin: 0 },
  keyboardAvoid: {
    flex: 1,
  },
  errorModal: {
    backgroundColor: "white",
    padding: 20,
    margin: 20,
    borderRadius: 12,
    alignSelf: "center",
    marginTop: "50%",
    width: "80%",
  },
  loader: { marginTop: 50 },
  scannerContainer: {
    flex: 1,
    backgroundColor: "black",
  },
  closeButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 10,
  },
  torchButton: {
    position: "absolute",
    bottom: 50,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 10,
  },
  errorText: { marginBottom: 20, textAlign: "center" },
  hint: {
    position: "absolute",
    bottom: 120,
    left: 0,
    right: 0,
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    paddingHorizontal: 20,
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },
  unfocusedContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  middleContainer: {
    flexDirection: "row",
    height: 250,
  },
  focusedContainer: {
    width: 250,
    borderWidth: 2,
    borderColor: "#6200ee",
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  toast: {
    position: "absolute",
    top: 0,
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 100,
  },
  toastContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    minHeight: 50,
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  toastText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default BarcodeScannerModal;
