import { 
  AuthResponse, 
  UserProfile, 
  DashboardStats, 
  Transaction, 
  PaymentStatus,
  MonthlyTrend,
  ConversionFunnel,
  ApiKey,
  AnalyticsDetail
} from '../types';

// ==========================================
// CONFIGURATION
// ==========================================

// SET THIS TO FALSE TO CONNECT TO YOUR REAL BACKEND
export const USE_MOCK_API = true;

// Your Local Backend URL (FastAPI)
const API_BASE_URL = 'http://localhost:8002/v1';

// ==========================================

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class TinkoApiService {
  private token: string | null = null;
  private currentUser: UserProfile | null = null;

  constructor() {
    const storedToken = localStorage.getItem('tinko_token');
    if (storedToken) {
      this.token = storedToken;
      const storedUser = localStorage.getItem('tinko_user');
      if (storedUser) this.currentUser = JSON.parse(storedUser);
    }
  }

  private getHeaders() {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  // Generic Fetch Wrapper
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || data.message || 'API Request Failed');
    }

    return data;
  }

  // Auth: Send OTP
  async sendOtp(email: string): Promise<{ message: string }> {
    if (USE_MOCK_API) {
      await delay(800);
      return { message: "OTP sent successfully" };
    }
    return this.request('/auth/email/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email, intent: 'login' }),
    });
  }

  // Auth: Verify OTP
  async verifyOtp(email: string, otp: string): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      await delay(1000);
      if (otp !== '123456') {
        throw new Error("Invalid OTP");
      }
      const isNewUser = email.includes('new');
      const token = "mock_jwt_token_" + Date.now();
      
      this.handleLoginSuccess(token, isNewUser, email);

      return {
        access_token: token,
        token_type: 'bearer',
        email,
        new_user: isNewUser
      };
    }

    const response = await this.request<AuthResponse>('/auth/email/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });

    this.handleLoginSuccess(response.access_token, response.new_user, response.email);
    return response;
  }

  private handleLoginSuccess(token: string, isNewUser: boolean, email: string) {
    this.token = token;
    localStorage.setItem('tinko_token', token);

    if (!isNewUser) {
        // If real backend, we usually fetch profile immediately after
        if(USE_MOCK_API) {
            this.currentUser = {
                id: '1',
                email,
                businessName: 'Acme Corp',
                fullName: 'John Doe',
                verified: true,
                businessType: 'SaaS',
                monthlyRevenue: 50000
            };
            localStorage.setItem('tinko_user', JSON.stringify(this.currentUser));
        } else {
            // For real backend, we'll let the app fetch the profile separately
        }
    }
  }

  async getCurrentUserProfileFromApi(): Promise<UserProfile> {
      if(USE_MOCK_API) {
          return this.currentUser!;
      }
      const profile = await this.request<UserProfile>('/customer/profile');
      this.currentUser = profile;
      localStorage.setItem('tinko_user', JSON.stringify(profile));
      return profile;
  }

  // Profile: Create
  async createProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    if (USE_MOCK_API) {
      await delay(1200);
      this.currentUser = {
        id: '2',
        email: data.email || 'user@example.com',
        verified: true,
        businessName: data.businessName || '',
        fullName: data.fullName || '',
        businessType: data.businessType,
        website: data.website,
        monthlyRevenue: data.monthlyRevenue
      };
      localStorage.setItem('tinko_user', JSON.stringify(this.currentUser));
      return this.currentUser;
    }

    const profile = await this.request<UserProfile>('/customer/profile', {
        method: 'POST',
        body: JSON.stringify(data)
    });
    this.currentUser = profile;
    localStorage.setItem('tinko_user', JSON.stringify(profile));
    return profile;
  }

  // Profile: Update
  async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    if (USE_MOCK_API) {
      await delay(1000);
      if (!this.currentUser) throw new Error("No user");
      this.currentUser = { ...this.currentUser, ...data };
      localStorage.setItem('tinko_user', JSON.stringify(this.currentUser));
      return this.currentUser;
    }

    const profile = await this.request<UserProfile>('/customer/profile', {
        method: 'PUT',
        body: JSON.stringify(data)
    });
    this.currentUser = profile;
    localStorage.setItem('tinko_user', JSON.stringify(profile));
    return profile;
  }

  // Dashboard: Get Stats
  async getDashboardStats(): Promise<{ stats: DashboardStats, trends: MonthlyTrend[] }> {
    if (USE_MOCK_API) {
      await delay(600);
      return {
        stats: {
          totalRevenueRecovered: 250000,
          failedPaymentsCount: 45,
          recoveryRate: 68.5,
          avgRecoveryTimeHours: 24,
          activeRecoveries: 12
        },
        trends: [
          { month: 'Jan', recovered: 40000, failed: 12000 },
          { month: 'Feb', recovered: 35000, failed: 15000 },
          { month: 'Mar', recovered: 50000, failed: 18000 },
          { month: 'Apr', recovered: 45000, failed: 14000 },
          { month: 'May', recovered: 60000, failed: 20000 },
          { month: 'Jun', recovered: 55000, failed: 16000 },
        ]
      };
    }
    return this.request('/analytics/dashboard');
  }

  // Payments: Get Failed List
  async getFailedPayments(): Promise<Transaction[]> {
    if (USE_MOCK_API) {
      await delay(800);
      return [
        {
          transactionRef: 'TXN_8823',
          amount: 1299.00,
          currency: 'INR',
          customerEmail: 'sarah.j@example.com',
          customerName: 'Sarah Johnson',
          status: PaymentStatus.FAILED,
          failedAt: '2024-05-15T10:30:00Z',
          failureReason: 'Insufficient funds',
          recoveryStatus: 'pending'
        },
        {
            transactionRef: 'TXN_9921',
            amount: 4999.00,
            currency: 'INR',
            customerEmail: 'mike.ross@example.com',
            customerName: 'Mike Ross',
            status: PaymentStatus.FAILED,
            failedAt: '2024-05-14T14:20:00Z',
            failureReason: 'Transaction blocked by bank',
            recoveryStatus: 'abandoned'
        },
        {
            transactionRef: 'TXN_7721',
            amount: 249.00,
            currency: 'INR',
            customerEmail: 'lisa.w@example.com',
            customerName: 'Lisa Wong',
            status: PaymentStatus.RECOVERED,
            failedAt: '2024-05-12T09:15:00Z',
            failureReason: 'Expired card',
            recoveryStatus: 'recovered'
        },
        {
            transactionRef: 'TXN_6612',
            amount: 15000.00,
            currency: 'INR',
            customerEmail: 'tech@startup.io',
            customerName: 'Tech Startup IO',
            status: PaymentStatus.PENDING,
            failedAt: '2024-05-16T11:45:00Z',
            failureReason: 'Network timeout',
            recoveryStatus: 'pending'
        }
      ];
    }
    const response: any = await this.request('/recoveries/failed-payments');
    return response.failed_payments || []; 
  }

  // Recovery: Create Link
  async createRecoveryLink(transactionRef: string): Promise<string> {
    if (USE_MOCK_API) {
      await delay(1500);
      return `https://pay.tinko.in/r/${transactionRef}_${Math.random().toString(36).substr(2, 5)}`;
    }
    const response: any = await this.request('/recovery-links/create', {
        method: 'POST',
        body: JSON.stringify({ transaction_ref: transactionRef, channel: 'email' })
    });
    return response.recovery_link;
  }

  // Analytics: Conversion Funnel
  async getConversionFunnel(): Promise<ConversionFunnel> {
    if (USE_MOCK_API) {
      await delay(700);
      return {
        totalTransactions: 1250,
        successful: 850,
        failed: 400,
        recoveryAttempts: 350,
        recovered: 280,
        conversionRate: 68.0 
      };
    }
    return this.request('/analytics/conversion-funnel');
  }

  // Analytics: Detailed
  async getDetailedAnalytics(days: number): Promise<AnalyticsDetail> {
    if (USE_MOCK_API) {
      await delay(1000);
      const dailyRecovered = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
          date: d.toLocaleDateString('en-US', { weekday: 'short' }),
          amount: Math.floor(Math.random() * 5000) + 1000
        };
      });

      return {
        dailyRecovered,
        failureReasons: [
          { name: 'Insufficient Funds', value: 45 },
          { name: 'Card Expired', value: 30 },
          { name: 'Bank Error', value: 15 },
          { name: 'Fraud Block', value: 10 },
        ],
        paymentMethods: [
          { name: 'Credit Card', value: 60 },
          { name: 'UPI', value: 30 },
          { name: 'Net Banking', value: 10 },
        ]
      };
    }
    // Assuming backend has this endpoint, else fallback to simple mock if not implemented yet on backend
    return this.request(`/analytics/detailed?days=${days}`);
  }

  // API Keys: List
  async getApiKeys(): Promise<ApiKey[]> {
    if (USE_MOCK_API) {
      await delay(500);
      const stored = localStorage.getItem('tinko_api_keys');
      if (stored) return JSON.parse(stored);

      const defaultKeys = [
        {
          id: '1',
          keyName: 'Production Key',
          keyPrefix: 'sk_live',
          maskedKey: 'sk_live_...94k2',
          scopes: ['read', 'write'],
          createdAt: '2024-01-15T10:30:00Z',
          lastUsedAt: '2024-05-20T08:15:00Z',
          isActive: true
        }
      ];
      localStorage.setItem('tinko_api_keys', JSON.stringify(defaultKeys));
      return defaultKeys;
    }
    const response: any = await this.request('/customer/api-keys');
    return response.api_keys;
  }

  // API Keys: Create
  async createApiKey(name: string): Promise<ApiKey> {
    if (USE_MOCK_API) {
      await delay(1000);
      const newKey: ApiKey = {
        id: Math.random().toString(36).substr(2, 9),
        keyName: name,
        keyPrefix: 'sk_live',
        maskedKey: `sk_live_...${Math.random().toString(36).substr(2, 4)}`,
        scopes: ['read', 'write'],
        createdAt: new Date().toISOString(),
        lastUsedAt: '-',
        isActive: true
      };
      
      const current = await this.getApiKeys();
      const updated = [...current, newKey];
      localStorage.setItem('tinko_api_keys', JSON.stringify(updated));
      return newKey;
    }
    
    return this.request('/customer/api-keys', {
        method: 'POST',
        body: JSON.stringify({ key_name: name, scopes: ['read', 'write'] })
    });
  }

  // API Keys: Revoke
  async revokeApiKey(id: string): Promise<void> {
    if (USE_MOCK_API) {
      await delay(500);
      const current = await this.getApiKeys();
      const updated = current.filter(k => k.id !== id);
      localStorage.setItem('tinko_api_keys', JSON.stringify(updated));
      return;
    }
    return this.request(`/customer/api-keys/${id}`, { method: 'DELETE' });
  }

  logout() {
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem('tinko_token');
    localStorage.removeItem('tinko_user');
  }

  getCurrentUser() {
    return this.currentUser;
  }
}

export const api = new TinkoApiService();