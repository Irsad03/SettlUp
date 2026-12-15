/**
 * ReceiptViewer.js
 * Belegfoto im Detail einer Ausgabe (Change add-receipt-photos): kleine Vorschau, Tippen öffnet
 * das Foto im Vollbild mit „Close“. Das Foto liegt privat in Supabase Storage und wird über einen
 * signierten Link (1 Stunde gültig) geladen. `useReceiptUrl` nutzt auch Edit expense.
 * Spec: openspec/specs/receipt-photos/spec.md
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { receiptUrl } from '../services/receiptService';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

/**
 * Signierter Link zu `path`; null solange er lädt oder wenn es kein Foto gibt.
 * `version` ändert sich, wenn das Foto unter demselben Pfad ersetzt wurde: dann neu laden.
 */
export function useReceiptUrl(path, version) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let active = true;
    setUrl(null);
    if (path) {
      receiptUrl(path)
        .then((signed) => active && setUrl(signed))
        .catch(() => active && setUrl(null));
    }
    return () => {
      active = false;
    };
  }, [path, version]);
  return url;
}

export default function ReceiptViewer({ path, version }) {
  const url = useReceiptUrl(path, version);
  const [open, setOpen] = useState(false);
  if (!path) return null;

  return (
    <View>
      <Text style={styles.label}>RECEIPT</Text>
      <Pressable
        style={styles.thumbBox}
        onPress={() => url && setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Open receipt photo"
      >
        {url ? (
          <Image source={{ uri: url }} style={styles.thumb} resizeMode="cover" />
        ) : (
          <ActivityIndicator color={colors.primary} />
        )}
      </Pressable>

      <Modal visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={styles.full}>
          {url && (
            <Image
              source={{ uri: url }}
              style={styles.fullImage}
              resizeMode="contain"
              accessibilityLabel="Receipt photo"
            />
          )}
          <Pressable
            style={styles.close}
            onPress={() => setOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.label,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginTop: spacing.xl,
    marginBottom: spacing.s,
  },
  thumbBox: {
    height: 160,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  full: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullImage: {
    flex: 1,
  },
  close: {
    alignSelf: 'center',
    marginVertical: spacing.l,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.m,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
  },
  closeText: {
    ...typography.label,
    color: '#000',
  },
});
