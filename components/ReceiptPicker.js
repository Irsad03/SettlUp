/**
 * ReceiptPicker.js
 * Zeile „Add receipt photo“ in Add/Edit expense (Change add-receipt-photos). Tippen fragt
 * „Take photo“ oder „Choose from gallery“ (expo-image-picker); danach zeigt eine kleine Vorschau
 * das Foto mit „Remove“. Höchstens ein Foto, der Inhalt wird nicht gelesen.
 * Spec: openspec/specs/receipt-photos/spec.md
 */
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

// Belege brauchen keine volle Auflösung; 0.5 hält den Upload klein.
const OPTIONS = { mediaTypes: ['images'], quality: 0.5 };

export const CAMERA_DENIED = 'Allow camera access in the settings to take a photo.';

async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('No camera access', CAMERA_DENIED);
    return null;
  }
  return ImagePicker.launchCameraAsync(OPTIONS);
}

/**
 * @param {{ uri: string|null, onChange: (uri: string|null) => void }} props
 *   `uri` ist ein neues lokales Foto oder der signierte Link eines gespeicherten; '' = lädt noch,
 *   null = kein Foto.
 */
export default function ReceiptPicker({ uri, onChange }) {
  const pick = (launch) => async () => {
    const result = await launch();
    if (result && !result.canceled && result.assets?.[0]?.uri) onChange(result.assets[0].uri);
  };

  const choose = () => {
    Alert.alert('Add receipt photo', undefined, [
      { text: 'Take photo', onPress: pick(takePhoto) },
      { text: 'Choose from gallery', onPress: pick(() => ImagePicker.launchImageLibraryAsync(OPTIONS)) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  if (uri == null) {
    return (
      <Pressable
        style={styles.addRow}
        onPress={choose}
        accessibilityRole="button"
        accessibilityLabel="Add receipt photo"
      >
        <Feather name="camera" size={18} color={colors.primary} />
        <Text style={styles.addText}>Add receipt photo</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.previewRow}>
      {uri ? (
        <Image source={{ uri }} style={styles.preview} accessibilityLabel="Receipt preview" />
      ) : (
        <View style={styles.preview} />
      )}
      <Text style={styles.previewText}>Receipt photo</Text>
      <Pressable
        onPress={choose}
        style={styles.smallButton}
        accessibilityRole="button"
        accessibilityLabel="Replace receipt photo"
      >
        <Text style={styles.replaceText}>Replace</Text>
      </Pressable>
      <Pressable
        onPress={() => onChange(null)}
        style={styles.smallButton}
        accessibilityRole="button"
        accessibilityLabel="Remove receipt photo"
      >
        <Text style={styles.removeText}>Remove</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginTop: spacing.m,
    paddingVertical: spacing.m,
    paddingHorizontal: spacing.l,
    borderRadius: radius.tile + 2,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  addText: {
    ...typography.label,
    color: colors.primary,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    marginTop: spacing.m,
    padding: spacing.s,
    borderRadius: radius.tile + 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  preview: {
    width: 48,
    height: 48,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
  },
  previewText: {
    ...typography.label,
    flex: 1,
    color: colors.text,
  },
  smallButton: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.s,
  },
  replaceText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  removeText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.negativeText,
  },
});
