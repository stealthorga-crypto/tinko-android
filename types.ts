
export interface UserProfile {
  id: string;
  email: string;
  fullName?: string;
  businessName: string;
  businessType?: string;
  phone?: string;
  website?: string;
  monthlyRevenue?: number;
  verified: boolean;
  createdAt?: string;
}

export enum PaymentStatus {
  FAILED = 'failed',
  PENDING = 'pending',
  RECOVERED = 'recovered'
}

export interface Transaction {
  transactionRef: string;
  amount: number;
  currency: string;
  customerEmail: string;
  customerName: string; // Enriched in frontend or mock
  status: PaymentStatus;
  failedAt: string;
  failureReason: string;
  recoveryStatus: 'pending' | 'recovered' | 'abandoned';
}

export interface DashboardStats {
  totalRevenueRecovered: number;
  failedPaymentsCount: number;
  recoveryRate: number;
  avgRecoveryTimeHours: number;
  activeRecoveries: number;
}

export interface MonthlyTrend {
  month: string;
  recovered: number;
  failed: number;
}

export interface ConversionFunnel {
  totalTransactions: number;
  successful: number;
  failed: number;
  recoveryAttempts: number;
  recovered: number;
  conversionRate: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  email: string;
  new_user: boolean;
}

export interface ApiKey {
  id: string;
  keyName: string;
  keyPrefix: string;
  maskedKey: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string;
  isActive: boolean;
}

export interface AnalyticsDetail {
  dailyRecovered: { date: string; amount: number }[];
  failureReasons: { name: string; value: number }[];
  paymentMethods: { name: string; value: number }[];
}

export type ViewState = 'AUTH' | 'ONBOARDING' | 'DASHBOARD' | 'PAYMENTS' | 'ANALYTICS' | 'SETTINGS';
