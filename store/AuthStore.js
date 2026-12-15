/**
 * AuthStore.js
 * Wer ist angemeldet? React Context für die ganze App (Change add-auth).
 * Beim Start wird die gespeicherte Session geladen (`loading`), danach ist `user`
 * entweder `{ id, name, email }` oder null. App.js zeigt je nachdem Welcome oder die Tabs.
 * add-profile: `user` hat zusätzlich `defaultCurrency` und `memberSince`; `updateProfile` speichert
 * Name oder Standardwährung und setzt den neuen User (Figma 22).
 * Spec: openspec/changes/add-auth/specs/auth/spec.md
 */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startError, setStartError] = useState(null);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    authService
      .getCurrentUser()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch((error) => {
        if (active) setStartError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    try {
      unsubscribe = authService.onSignedOut(() => setUser(null));
    } catch {
      // Ohne .env gibt es keinen Client; startError zeigt den Hinweis.
    }
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const actions = useMemo(
    () => ({
      async signUp(form) {
        const result = await authService.signUp(form);
        if (result.user) setUser(result.user);
        return result;
      },
      async signIn(form) {
        const signedIn = await authService.signIn(form);
        setUser(signedIn);
        return signedIn;
      },
      async updateProfile(changes) {
        const updated = await authService.updateProfile(changes);
        setUser(updated);
        return updated;
      },
      async signOut() {
        await authService.signOut();
        setUser(null);
      },
    }),
    [],
  );

  const value = useMemo(
    () => ({ user, loading, startError, ...actions }),
    [user, loading, startError, actions],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('AuthProvider is missing');
  return auth;
}
