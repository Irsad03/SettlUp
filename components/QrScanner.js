// QR-Code scannen: Kamera im Vollbild, liefert den gelesenen Text einmal
import { useRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Feather } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function QrScanner({ visible, onScanned, onClose }) {
  const [permission, requestPermission] = useCameraPermissions();
  // Kamera meldet denselben Code mehrmals
  const done = useRef(false);

  const handleScan = ({ data }) => {
    if (done.current) return;
    done.current = true;
    onScanned(data);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      onShow={() => {
        done.current = false;
      }}
    >
      <SafeAreaView style={styles.screen}>
        <View style={styles.topRow}>
          <Pressable
            onPress={onClose}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel="Close scanner"
          >
            <Feather name="x" size={22} color={colors.onDark} />
          </Pressable>
          <Text style={styles.title}>Scan QR code</Text>
          <View style={styles.placeholder} />
        </View>

        {permission?.granted ? (
          <View style={styles.cameraBox}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={handleScan}
            />
            <View style={styles.frame} pointerEvents="none" />
          </View>
        ) : (
          <View style={styles.permission}>
            <Feather name="camera" size={40} color={colors.onDark} />
            <Text style={styles.permissionText}>
              {permission && !permission.canAskAgain
                ? 'Camera access is off. Allow it in the phone settings or enter the code.'
                : 'SettlUp needs the camera to scan the QR code.'}
            </Text>
            {(!permission || permission.canAskAgain) && (
              <PrimaryButton label="Allow camera" onPress={requestPermission} style={styles.allow} />
            )}
          </View>
        )}

        <Text style={styles.hint}>Point the camera at the QR code under "Invite people" in the group.</Text>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.header,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.m,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: radius.tile,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 40,
  },
  title: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '800',
    color: colors.onDark,
  },
  cameraBox: {
    flex: 1,
    margin: spacing.xl,
    borderRadius: radius.card,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: 220,
    height: 220,
    borderRadius: radius.card,
    borderWidth: 3,
    borderColor: colors.onDark,
  },
  permission: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.l,
    paddingHorizontal: spacing.xl,
  },
  permissionText: {
    ...typography.body,
    color: colors.onDark,
    textAlign: 'center',
  },
  allow: {
    alignSelf: 'stretch',
  },
  hint: {
    ...typography.caption,
    color: colors.onDarkMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
  },
});
