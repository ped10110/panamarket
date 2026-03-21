import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Database Types ────────────────────────────────────────────────────────────

export interface DbProfile {
  id: string;
  name: string;
  phone: string | null;
  country: string;
  country_flag: string;
  kyc_tier: 0 | 1 | 2;
  kyc_status: 'unverified' | 'pending' | 'approved' | 'rejected';
  role: 'user' | 'verified_creator' | 'admin';
  created_at: string;
}

export interface DbWallet {
  id: string;
  user_id: string;
  balance: number;
  currency: string;
  updated_at: string;
}

export interface DbTransaction {
  id: string;
  user_id: string;
  type: 'deposit' | 'withdrawal' | 'trade_buy' | 'trade_sell' | 'payout' | 'fee';
  amount: number;
  description: string;
  provider: string | null;
  status: 'pending' | 'completed' | 'failed';
  reference: string | null;
  created_at: string;
}

export interface DbTrade {
  id: string;
  user_id: string;
  market_id: string;
  outcome: 'yes' | 'no';
  amount: number;
  shares: number;
  price: number;
  status: 'open' | 'won' | 'lost';
  payout: number | null;
  created_at: string;
}

export interface DbKycSubmission {
  id: string;
  user_id: string;
  tier_requested: 1 | 2;
  full_name: string;
  id_type: string;
  id_number: string;
  phone: string;
  country: string;
  selfie_url: string | null;
  id_doc_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewer_note: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}
