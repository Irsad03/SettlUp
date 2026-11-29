/**
 * useStatusBarStyle.js
 * Setzt die Farbe der Statusleiste, sobald ein Screen im Fokus ist:
 * „light“ auf dunklem Kopfbereich (Figma 02, 06), „dark“ auf hellem Hintergrund.
 */
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { setStatusBarStyle } from 'expo-status-bar';

export default function useStatusBarStyle(style) {
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(style);
    }, [style]),
  );
}
