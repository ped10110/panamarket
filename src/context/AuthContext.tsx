'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase, DbProfile, DbWallet, DbTransaction } from '@/lib/supabase';

export type AuthMethod = 'phone' | 'email';

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'trade_buy' | 'trade_sell' | 'payout' | 'fee';
  amount: number;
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
  balance: number;
  createdAt: string;
  isVerified: boolean;
  kycTier: 0 | 1 | 2;
  kycStatus: 'unverified' | 'pending' | 'approved' | 'rejected';
  role: 'user' | 'verified_creator' | 'admin';
  transactions: Transaction[];
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  updateBalance: (amount: number, tx: Omit<Transaction, 'id' | 'timestamp'>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

export interface SignupData {
  name: string;
  identifier: string;
  password: string;
  country: string;
  method: AuthMethod;
}

const AuthContext = createContext<AuthContextType | null>(null);

const COUNTRY_FLAGS: Record<string, string> = {
  Nigeria: '🇳🇬', Kenya: '🇰🇪', 'South Africa': '🇿🇦', Ghana: '🇬🇭',
  Ethiopia: '🇪🇹', Tanzania: '🇹🇿', Uganda: '🇺🇬', Rwanda: '🇷🇼',
  Senegal: '🇸🇳', Morocco: '🇲🇦', Egypt: '🇪🇬', 'Ivory Coast': '🇨🇮',
  Cameroon: '🇨🇲', Zambia: '🇿🇲', Zimbabwe: '🇿🇼', Other: '🌍',
};

function mapToUser(
  supabaseUser: SupabaseUser,
  profile: DbProfile,
  wallet: DbWallet | null,
  transactions: DbTransaction[]
): User {
  return {
    id: supabaseUser.id,
    name: profile.name,
    email: supabaseUser.email,
    phone: profile.phone ?? undefined,
    country: profile.country,
    countryFlag: profile.country_flag,
    authMethod: profile.phone ? 'phone' : 'email',
    balance: wallet?.balance ?? 0,
    createdAt: profile.created_at,
    isVerified: profile.kyc_tier >= 1,
    kycTier: profile.kyc_tier,
    kycStatus: profile.kyc_status,
    role: profile.role,
    transactions: transactions.map(t => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      description: t.description,
      provider: t.provider ?? undefined,
      status: t.status,
      timestamp: t.created_at,
    })),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function loadUser(supabaseUser: SupabaseUser) {
    const [profileRes, walletRes, txRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', supabaseUser.id).single(),
      supabase.from('wallets').select('*').eq('user_id', supabaseUser.id).single(),
      supabase.from('transactions').select('*').eq('user_id', supabaseUser.id).order('created_at', { ascending: false }).limit(50),
    ]);

    if (profileRes.data) {
      setUser(mapToUser(supabaseUser, profileRes.data, walletRes.data, txRes.data ?? []));
    }
  }

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUser(session.user).finally(() => setIsLoading(false));
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUser(session.user);
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function login(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }

  async function signup(data: SignupData) {
    const email = data.method === 'email'
      ? data.identifier
      : `${data.identifier.replace(/\D/g, '')}@panamarket.phone`;

    const redirectUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback`
      : 'https://panamarket.vercel.app/auth/callback';

    const { data: authData, error } = await supabase.auth.signUp({
      email,
      password: data.password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          name: data.name,
          country: data.country,
          phone: data.method === 'phone' ? data.identifier : null,
        },
      },
    });

    if (error) throw new Error(error.message);
    if (!authData.user) throw new Error('Signup failed');

    // Create profile
    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      name: data.name,
      phone: data.method === 'phone' ? data.identifier : null,
      country: data.country,
      country_flag: COUNTRY_FLAGS[data.country] ?? '🌍',
      kyc_tier: 0,
      kyc_status: 'unverified',
      role: 'user',
    });
    if (profileError) throw new Error(profileError.message);

    // Create wallet
    await supabase.from('wallets').insert({
      user_id: authData.user.id,
      balance: 0,
      currency: 'USDC',
    });
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  async function updateBalance(amount: number, txData: Omit<Transaction, 'id' | 'timestamp'>) {
    if (!user) return;

    const newBalance = Math.max(0, user.balance + amount);

    const [walletRes, txRes] = await Promise.all([
      supabase.from('wallets').update({ balance: newBalance, updated_at: new Date().toISOString() }).eq('user_id', user.id),
      supabase.from('transactions').insert({
        user_id: user.id,
        type: txData.type,
        amount: txData.amount,
        description: txData.description,
        provider: txData.provider ?? null,
        status: txData.status,
      }).select().single(),
    ]);

    if (txRes.data) {
      setUser(prev => prev ? {
        ...prev,
        balance: newBalance,
        transactions: [{
          id: txRes.data.id,
          type: txRes.data.type,
          amount: txRes.data.amount,
          description: txRes.data.description,
          provider: txRes.data.provider ?? undefined,
          status: txRes.data.status,
          timestamp: txRes.data.created_at,
        }, ...prev.transactions],
      } : null);
    }
  }

  async function refreshUser() {
    const { data: { user: sbUser } } = await supabase.auth.getUser();
    if (sbUser) await loadUser(sbUser);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateBalance, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
