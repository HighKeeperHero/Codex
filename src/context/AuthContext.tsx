// ═══════════════════════════════════════════════════════
//   CODEX — Auth Context
// ═══════════════════════════════════════════════════════

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchHero, MOCK_HEROES, type Hero } from '@/api/pik';

const ROOT_ID_KEY = 'codex.rootId';

interface AuthState {
  hero:         Hero | null;
  rootId:       string | null;
  isLoading:    boolean;
  isRefreshing: boolean;
  signIn:       (rootId: string) => Promise<void>;
  signOut:      () => Promise<void>;
  refreshHero:  () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hero,         setHero]         = useState<Hero | null>(null);
  const [rootId,       setRootId]       = useState<string | null>(null);
  const [isLoading,    setIsLoading]    = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Restore session on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(ROOT_ID_KEY);
        if (stored) {
          try {
            const data = await fetchHero(stored);
            setRootId(stored);
            setHero(data);
          } catch {
            // API offline — restore from mock if ID matches
            const mock = MOCK_HEROES.find(h => h.root_id === stored);
            if (mock) { setRootId(stored); setHero(mock); }
            else await AsyncStorage.removeItem(ROOT_ID_KEY);
          }
        }
      } catch {
        await AsyncStorage.removeItem(ROOT_ID_KEY);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      let data: Hero;
      try {
        data = await fetchHero(id);
      } catch {
        // CORS or offline — fall back to mock
        const mock = MOCK_HEROES.find(h => h.root_id === id);
        if (!mock) throw new Error('Hero not found');
        data = mock;
      }
      await AsyncStorage.setItem(ROOT_ID_KEY, id);
      setRootId(id);
      setHero(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(ROOT_ID_KEY);
    setRootId(null);
    setHero(null);
  }, []);

  const refreshHero = useCallback(async () => {
    if (!rootId) return;
    setIsRefreshing(true);
    try {
      const data = await fetchHero(rootId);
      setHero(data);
    } catch {
      // Keep existing data if refresh fails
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
