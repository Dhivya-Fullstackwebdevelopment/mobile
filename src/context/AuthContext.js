import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api, setOnUnauthorized, setToken } from '../api/client';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const signOut = useCallback(async () => {
    setToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync('po_token').catch(() => {});
  }, []);

  useEffect(() => {
    setOnUnauthorized(signOut);
    (async () => {
      try {
        const t = await SecureStore.getItemAsync('po_token');
        if (t) {
          setToken(t);
          const { user: u } = await api.get('/api/auth/me');
          setUser(u);
        }
      } catch (e) {
        if (e.code !== 'NETWORK') await signOut(); // offline: stay on login, keep token
        else setToken(null);
      } finally {
        setBooting(false);
      }
    })();
  }, [signOut]);

  const finish = async ({ token, user: u }) => {
    setToken(token);
    await SecureStore.setItemAsync('po_token', token);
    setUser(u);
  };
  const signIn = async (email, password) => finish(await api.post('/api/auth/login', { email, password }));
  const register = async (name, email, password) => finish(await api.post('/api/auth/register', { name, email, password }));

  return <Ctx.Provider value={{ user, booting, signIn, register, signOut }}>{children}</Ctx.Provider>;
}
