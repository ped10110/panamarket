'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type AuthMethod = 'phone' | 'email';

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'trade_buy' | 'trade_sell' | 'payout' | 'fee';
  amount: number; // positive = credit, negative = debit
  description: string;
  provider?: string;
  status: 'completed' | 'pending' | 'failed';
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  country: string;
  countryFlag: string;
  authMethod: AuthMethod;
  balance: number; // USDC
  createdAt: string;
  isVerified: boolean;
  kycTier: 0 | 1 | 2; // 0=phone only, 1=ID verified, 2=full KYC
  transactions: Transaction[];
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (identifier: string, password: string, method: AuthMethod) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  updateBalance: (amount: number, tx: Omit<Transaction, 'id' | 'timestamp'>) => void;
}

export interface SignupData {
  name: string;
  identifier: string; // phone or email
  password: string;
  country: string;
  method: AuthMethod;
}

const AuthContext = createContext<AuthContextType | null>(null);

const COUNTRY_FLAGS: Record<string, string> = {
  Nigeria: '🇳🇬',
  Kenya: '🇰🇪',
  'South Africa': '🇿🇦',
  Ghana: '🇬🇭',
  Ethiopia: '🇪🇹',
  Tanzania: '🇹🇿',
  Uganda: '🇺🇬',
  Rwanda: '🇷🇼',
  Senegal: '🇸🇳',
  Morocco: '🇲🇦',
  Egypt: '🇪🇬',
  'Ivory Coast': '🇨🇮',
  Cameroon: '🇨🇲',
  Zambia: '🇿🇲',
  Other: '🌍',
};

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx001',
    type: 'deposit',
    amount: 50,
    description: 'Deposit via M-Pesa',
    provider: 'M-Pesa',
    status: 'completed',
    timestamp: '2026-03-10T09:22:00Z',
  },
  {
    id: 'tx002',
    type: 'trade_buy',
    amount: -25,
    description: 'Bought YES on "Will Nigeria win AFCON 2027?"',
    status: 'completed',
    timestamp: '2026-03-11T14:05:00Z',
  },
  {
    id: 'tx003',
    type: 'deposit',
    amount: 100,
    description: 'Deposit via OPay',
    provider: 'OPay',
    status: 'completed',
    timestamp: '2026-03-12T11:30:00Z',
  },
  {
    id: 'tx004',
    type: 'trade_buy',
    amount: -48,
    description: 'Bought YES on "Will APC win 2027 election?"',
    status: 'completed',
    timestamp: '2026-03-13T16:45:00Z',
  },
  {
    id: 'tx005',
    type: 'payout',
    amount: 200,
    description: 'Payout: Nigeria eNaira 10M users — Won!',
    status: 'completed',
    timestamp: '2026-03-14T08:00:00Z',
  },
  {
    id: 'tx006',
    type: 'withdrawal',
    amount: -28.50,
    description: 'Withdrawal to M-Pesa',
    provider: 'M-Pesa',
    status: 'completed',
    timestamp: '2026-03-15T10:15:00Z',
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('panamarket_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('panamarket_user');
      }
    }
    setIsLoading(false);
  }, []);

  function persist(u: User) {
    setUser(u);
    localStorage.setItem('panamarket_user', JSON.stringify(u));
  }

  async function login(identifier: string, _password: string, method: AuthMethod) {
    // Simulate API call
    await new Promise(r => setTimeout(r, 1200));
    const mockUser: User = {
      id: 'user_' + Math.random().toString(36).slice(2, 8),
      name: 'Demo User',
      [method === 'phone' ? 'phone' : 'email']: identifier,
      country: 'Nigeria',
      countryFlag: '🇳🇬',
      authMethod: method,
      balance: 248.50,
      createdAt: '2026-01-15',
      isVerified: true,
      kycTier: 1,
      transactions: MOCK_TRANSACTIONS,
    };
    persist(mockUser);
  }

  async function signup(data: SignupData) {
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));
    const newUser: User = {
      id: 'user_' + Math.random().toString(36).slice(2, 8),
      name: data.name,
      [data.method === 'phone' ? 'phone' : 'email']: data.identifier,
      country: data.country,
      countryFlag: COUNTRY_FLAGS[data.country] || '🌍',
      authMethod: data.method,
      balance: 0,
      createdAt: new Date().toISOString().split('T')[0],
      isVerified: false,
      kycTier: 0,
      transactions: [],
    };
    persist(newUser);
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('panamarket_user');
  }

  function updateBalance(amount: number, txData: Omit<Transaction, 'id' | 'timestamp'>) {
    if (!user) return;
    const tx: Transaction = {
      ...txData,
      id: 'tx_' + Math.random().toString(36).slice(2, 10),
      timestamp: new Date().toISOString(),
    };
    const updated: User = {
      ...user,
      balance: Math.max(0, user.balance + amount),
      transactions: [tx, ...user.transactions],
    };
    persist(updated);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateBalance }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
