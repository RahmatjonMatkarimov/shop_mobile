import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  Modal,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { IconButton, Button } from "react-native-paper";

interface BarcodeScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void;
}

const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  visible,
  onClose,
  onScan,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);

  useEffect(() => {
    if (visible && (!permission || !permission.granted)) {
      requestPermission();
    }
    if (visible) {
      setScanned(false);
      Keyboard.dismiss();
    }
  }, [visible, permission]);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    onScan(data);
    onClose();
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
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoid}
        >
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
          </View>
          <Text style={styles.hint}>
            Shtrix-kodni kvadrat markaziga joylashtiring
          </Text>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  nativeOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modal: { margin: 0, justifyContent: "center", alignItems: "center" },
  keyboardAvoid: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  errorModal: {
    backgroundColor: "white",
    padding: 20,
    margin: 20,
    borderRadius: 12,
    width: "80%",
  },
  loader: { marginTop: 50 },
  scannerContainer: {
    width: "90%",
    height: "65%",
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: "black",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  torchButton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  errorText: { marginBottom: 20, textAlign: "center" },
  hint: {
    color: "white",
    marginTop: 20,
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  overlay: {
    padding: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    ...StyleSheet.absoluteFillObject,
  },
  unfocusedContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  middleContainer: {
    flexDirection: "row",
    height: 200,
  },
  focusedContainer: {
    width: 200,
    borderWidth: 2,
    borderColor: "#6200ee",
    backgroundColor: "transparent",
  },
});

export default BarcodeScannerModal;
