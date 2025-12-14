// src/services/api.ts

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface LoginData {
  username: string;
  password: string;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
}

interface InvoiceData {
  userId: number;
  workName: string;
  invoiceNumber: string;
  creditorCNPJ: string;
  companyCNPJ: string;
  issueDate: string;
  qualityQuantity: string;
  qualityVisual: string;
  qualityDimensional: string;
  qualityDeadline: string;
  qualityInvoiceData: string;
  qualityObservations?: string;
  observation?: string;
  selfiePhoto: string;
  invoicePhoto: string;
  materialPhoto: string;
}

class ApiService {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    console.log('🌐 ApiService inicializado com baseURL:', this.baseURL);
  }

  // Método auxiliar para fazer requisições
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    console.log('📤 API REQUEST:');
    console.log('  URL:', url);
    console.log('  Method:', options.method || 'GET');
    console.log('  Body:', options.body);

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      console.log('📡 API RESPONSE:');
      console.log('  Status:', response.status);
      console.log('  StatusText:', response.statusText);
      console.log('  OK:', response.ok);

      const data = await response.json();
      console.log('  Data:', data);

      if (!response.ok) {
        console.error('❌ Response Error:', data);
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      console.log('✅ Request bem-sucedido');
      return data;

    } catch (error: any) {
      console.error('❌ FETCH ERROR:', error);
      console.error('  Message:', error.message);
      throw error;
    }
  }

  // ==================== AUTH ====================

  async login(credentials: LoginData) {
    console.log('🔑 LOGIN REQUEST');
    return this.request<{ success: boolean; user: any; message: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      }
    );
  }

  async register(userData: RegisterData) {
    console.log('📝 REGISTER REQUEST');
    return this.request<{ success: boolean; userId: number; message: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(userData),
      }
    );
  }

  async changePassword(userId: number, currentPassword: string, newPassword: string) {
    console.log('🔐 CHANGE PASSWORD REQUEST:');
    console.log('  userId:', userId);
    console.log('  typeof userId:', typeof userId);
    console.log('  currentPassword length:', currentPassword.length);
    console.log('  newPassword length:', newPassword.length);

    return this.request<{ success: boolean; message: string }>(
      '/auth/change-password',
      {
        method: 'POST',
        body: JSON.stringify({ userId, currentPassword, newPassword }),
      }
    );
  }

  // ==================== INVOICES ====================

  async createInvoice(invoiceData: InvoiceData) {
    return this.request<{ success: boolean; invoiceId: number; message: string }>(
      '/invoices',
      {
        method: 'POST',
        body: JSON.stringify(invoiceData),
      }
    );
  }

  async getInvoices(userId?: number, limit: number = 50, offset: number = 0) {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
      ...(userId && { userId: userId.toString() }),
    });

    return this.request<{ success: boolean; data: any[]; count: number }>(
      `/invoices?${params}`
    );
  }

  async getInvoiceById(id: number) {
    return this.request<{ success: boolean; data: any }>(
      `/invoices/${id}`
    );
  }

  async getDashboardStats(userId?: number) {
    const params = userId ? `?userId=${userId}` : '';
    return this.request<{ success: boolean; stats: any }>(
      `/invoices/stats/dashboard${params}`
    );
  }

  async deleteInvoice(id: number, userId: number) {
    return this.request<{ success: boolean; message: string }>(
      `/invoices/${id}`,
      {
        method: 'DELETE',
        body: JSON.stringify({ userId }),
      }
    );
  }

  // ==================== COMPANIES ====================

  async validateCompanyCNPJ(cnpj: string) {
    return this.request<{ 
      success: boolean;
      valid: boolean;
      company?: { cnpj: string; name: string };
      message: string;
    }>(`/companies/validate/${encodeURIComponent(cnpj)}`);
  }

  async getCompanies() {
    return this.request<{ 
      success: boolean; 
      companies: Array<{ cnpj: string; name: string }>;
      total: number;
    }>('/companies');
  }

  async searchCompanies(term: string) {
    return this.request<{ 
      success: boolean; 
      companies: Array<{ cnpj: string; name: string }>;
      total: number;
    }>(`/companies/search/${encodeURIComponent(term)}`);
  }

  // ==================== CREDITORS ====================

  async validateCreditorCNPJ(cnpj: string) {
    return this.request<{ 
      success: boolean;
      valid: boolean;
      creditor?: { cnpj: string; name: string };
      message: string;
    }>(`/creditors/validate/${encodeURIComponent(cnpj)}`);
  }

  async getCreditors() {
    return this.request<{ 
      success: boolean; 
      creditors: Array<{ cnpj: string; name: string }>;
      total: number;
    }>('/creditors');
  }

  async searchCreditors(term: string) {
    return this.request<{ 
      success: boolean; 
      creditors: Array<{ cnpj: string; name: string }>;
      total: number;
    }>(`/creditors/search/${encodeURIComponent(term)}`);
  }

  // ==================== ENTERPRISES ====================

  async getEnterprises() {
    return this.request<{ 
      success: boolean; 
      enterprises: Array<{ id: number; name: string }>;
      total: number;
    }>('/enterprises');
  }

  async getEnterpriseById(id: number) {
    return this.request<{ 
      success: boolean; 
      enterprise: { id: number; name: string };
    }>(`/enterprises/${id}`);
  }

  async searchEnterprises(term: string) {
    return this.request<{ 
      success: boolean; 
      enterprises: Array<{ id: number; name: string }>;
      total: number;
    }>(`/enterprises/search/${encodeURIComponent(term)}`);
  }

  // ==================== HEALTH CHECK ====================

  async healthCheck() {
    return this.request<{ status: string; message: string; timestamp: string }>(
      '/health'
    );
  }
}

// Exportar instância singleton
export const apiService = new ApiService();

export default apiService;
