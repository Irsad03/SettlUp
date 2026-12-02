/**
 * supabase.js
 * Supabase-Client für die ganze App (Change add-auth). URL und Key kommen aus `.env`
 * (Vorlage `.env.example`); Expo liest nur Variablen mit dem Präfix EXPO_PUBLIC_.
 * Die Session wird in AsyncStorage gespeichert, damit man angemeldet bleibt.
 * Ergänzung aus externen Quellen: Aufbau nach supabase.com/docs/guides/auth/quickstarts/react-native.
 */
import 'react-native-url-polyfill/auto';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isConfigured = Boolean(url && key);

export const supabase = isConfigured
  ? createClient(url, key, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Token nur erneuern, solange die App im Vordergrund ist.
if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not set up. Copy .env.example to .env and restart "npm start".');
  }
  return supabase;
}
