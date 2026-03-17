export type MarketScope = 'local' | 'international';

export type MarketCategory =
  | 'politics'
  | 'sports'
  | 'economics'
  | 'crypto'
  | 'entertainment'
  | 'agriculture'
  | 'technology'
  | 'elections';

export type MarketStatus = 'live' | 'upcoming' | 'resolved' | 'disputed';

export type MarketProposalStatus = 'pending' | 'approved' | 'rejected' | 'live';

export type CreatorRole = 'platform' | 'verified_creator' | 'community';

export type Currency = 'USDC' | 'cNGN' | 'ZARP' | 'KES' | 'GHS';

export type MobileMoneyProvider = 'mpesa' | 'mtn' | 'opay' | 'airtel';

export type ResolutionSource =
  | 'official_government'
  | 'reuters_ap'
  | 'community_reporters'
  | 'uma_oracle'
  | 'chainlink'
  | 'sports_body'
  | 'central_bank'
  | 'exchange_data'
  | 'other';

export interface Market {
  id: string;
  title: string;
  description: string;
  category: MarketCategory;
  scope: MarketScope;
  country: string;
  countryFlag: string;
  region?: string; // e.g. "West Africa", "East Africa", "Global"
  status: MarketStatus;
  creatorRole: CreatorRole;
  creatorName?: string;
  yesPrice: number;
  noPrice: number;
  volume: number;
  liquidity: number;
  endDate: string;
  createdAt: string;
  tags: string[];
  resolutionSource: ResolutionSource;
  resolutionDetails?: string;
  imageUrl?: string;
  resolvedOutcome?: 'yes' | 'no';
  featured?: boolean;
  verified?: boolean; // platform-verified market
}

export interface MarketProposal {
  id: string;
  title: string;
  description: string;
  category: MarketCategory;
  scope: MarketScope;
  country: string;
  countryFlag: string;
  endDate: string;
  resolutionSource: ResolutionSource;
  resolutionDetails: string;
  initialLiquidity: number;
  creatorFee: number;
  creatorId: string;
  creatorName: string;
  creatorRole: CreatorRole;
  status: MarketProposalStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewNote?: string;
  tags: string[];
}

export interface Position {
  marketId: string;
  market: Market;
  outcome: 'yes' | 'no';
  shares: number;
  avgPrice: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
}

export interface UserStats {
  totalInvested: number;
  totalValue: number;
  totalPnl: number;
  totalPnlPercent: number;
  marketsTraded: number;
  winRate: number;
  balance: number;
  currency: Currency;
}

export interface MobileMoneyTransaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  provider: MobileMoneyProvider;
  amount: number;
  currency: string;
  usdcAmount: number;
  status: 'pending' | 'completed' | 'failed';
  phone: string;
  timestamp: string;
}

export interface OrderBook {
  bids: { price: number; size: number }[];
  asks: { price: number; size: number }[];
}
