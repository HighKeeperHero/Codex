// ═══════════════════════════════════════════════════════
//   CODEX — Auth Context
// ═══════════════════════════════════════════════════════

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { fetchHero, type Hero } from '@/api/pik';

const ROOT_ID_KEY = 'codex.rootId';

interface AuthState {
  hero:       Hero | null;
  rootId:     string | null;
  isLoading:  boolean;
  isRefreshing: boolean;
  signIn:     (rootId: string) => Promise<void>;
  signOut:    () => Promise<void>;
  refreshHero: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hero, setHero]           = useState<Hero | null>(null);
  const [rootId, setRootId]       = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Restore session on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await SecureStore.getItemAsync(ROOT_ID_KEY);
        if (stored) {
          const data = await fetchHero(stored);
          setRootId(stored);
          setHero(data);
        }
      } catch {
        // Stale session or API offline — clear it
        await SecureStore.deleteItemAsync(ROOT_ID_KEY);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const data = await fetchHero(id);
      await SecureStore.setItemAsync(ROOT_ID_KEY, id);
      setRootId(id);
      setHero(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await SecureStore.deleteItemAsync(ROOT_ID_KEY);
    setRootId(null);
    setHero(null);
  }, []);

  const refreshHero = useCallback(async () => {
    if (!rootId) return;
    setIsRefreshing(true);
    try {
      const data = await fetchHero(rootId);
      setHero(data);
    } finally {
      setIsRefreshing(false);
    }
  }, [rootId]);

  return (
    <AuthContext.Provider value={{ hero, rootId, isLoading, isRefreshing, signIn, signOut, refreshHero }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
