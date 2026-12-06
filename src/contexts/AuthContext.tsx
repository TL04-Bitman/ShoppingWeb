import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Address, User } from '@/types';
import { maskName } from '@/utils/format';
import { createId, readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';

interface AuthContextValue {
  user: User | null;
  login: (account: string, type: 'email' | 'phone') => void;
  logout: () => void;
  addAddress: (input: Omit<Address, 'id'>) => Address | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStorage<User | null>(STORAGE_KEYS.auth, null));

  useEffect(() => {
    writeStorage(STORAGE_KEYS.auth, user);
  }, [user]);

  const login = useCallback((account: string, type: 'email' | 'phone') => {
    const normalized = account.trim();
    setUser((current) => {
      if (current && current.account === normalized && current.type === type) {
        return current;
      }
      return {
        account: normalized,
        type,
        name: maskName(normalized, type),
        addresses: [],
      };
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const addAddress = useCallback(
    (input: Omit<Address, 'id'>) => {
      if (!user) {
        return null;
      }
      const shouldBeDefault = Boolean(input.isDefault) || user.addresses.length === 0;
      const address: Address = {
        ...input,
        id: createId('addr-'),
        isDefault: shouldBeDefault,
      };
      setUser({
        ...user,
        addresses: [
          ...user.addresses.map((item) =>
            shouldBeDefault ? { ...item, isDefault: false } : item,
          ),
          address,
        ],
      });
      return address;
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, login, logout, addAddress }),
    [user, login, logout, addAddress],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
