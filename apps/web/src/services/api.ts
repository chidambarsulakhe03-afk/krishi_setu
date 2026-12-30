import type { SupportedLanguage } from '@kisan-setu/shared';

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE = import.meta.env.PROD
  ? configuredApiBase || '/api'
  : configuredApiBase || 'http://localhost:5000/api';
let accessToken: string | null = null;
let refreshRequest: Promise<any> | null = null;

const requestRefresh = () => {
  if (!refreshRequest) {
    refreshRequest = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include'
    }).then((response) => response.json()).finally(() => {
      refreshRequest = null;
    });
  }
  return refreshRequest;
};

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const getAuthHeaders = (): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  return headers;
};

const authenticatedFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const request = () => {
    const headers = new Headers(options.headers);
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    return fetch(url, { ...options, headers });
  };

  let refreshAttempted = false;
  if (!accessToken) {
    refreshAttempted = true;
    try {
      const refreshResult = await requestRefresh();
      if (refreshResult?.success && refreshResult.data?.token) {
        accessToken = refreshResult.data.token;
      }
    } catch {
      // Let the API response below drive the normal expired-session handling.
    }
  }

  let res = await request();
  if (res.status === 401 && !refreshAttempted) {
    refreshAttempted = true;
    try {
      const refreshResult = await requestRefresh();
      if (refreshResult?.success && refreshResult.data?.token) {
        accessToken = refreshResult.data.token;
        res = await request();
      } else {
        accessToken = null;
      }
    } catch {
      accessToken = null;
    }
  }
  if (res.status === 401 && refreshAttempted) {
    accessToken = null;
    window.dispatchEvent(new Event('kisan:auth-expired'));
  }
  return res;
};

export const api = {
  // Auth
  async login(loginId: string, password: string) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ loginId, password })
      });
      const data = await res.json();
      if (!res.ok) return data;
      return data;
    } catch {
      return {
        success: false,
        error: `Cannot reach the server at ${API_BASE}. Please check the API connection and try again.`
      };
    }
  },

  async register(data: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    });
    return res.json();
  },

  refreshSession() {
    return requestRefresh();
  },

  async logout() {
    const res = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    return res.json();
  },

  async getSessions() {
    const res = await authenticatedFetch(`${API_BASE}/auth/sessions`, { headers: getAuthHeaders() });
    return res.json();
  },

  async revokeSession(id: string) {
    const res = await authenticatedFetch(`${API_BASE}/auth/sessions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async logoutAllSessions() {
    const res = await authenticatedFetch(`${API_BASE}/auth/sessions/logout-all`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    return res.json();
  },

  async checkUniqueIdAvailability(uniqueId: string) {
    const query = new URLSearchParams({ uniqueId }).toString();
    const res = await fetch(`${API_BASE}/auth/unique-id-availability?${query}`);
    return res.json();
  },

  async getMe() {
    const res = await authenticatedFetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateProfile(data: any) {
    const res = await authenticatedFetch(`${API_BASE}/users/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Products
  async getProducts(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/products${query ? `?${query}` : ''}`);
    return res.json();
  },

  async getMyProducts() {
    const res = await authenticatedFetch(`${API_BASE}/products/mine`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getProductById(id: string) {
    const res = await fetch(`${API_BASE}/products/${id}`);
    return res.json();
  },

  async createProduct(data: any) {
    const res = await authenticatedFetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateProduct(id: string, data: any) {
    const res = await authenticatedFetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteProduct(id: string) {
    const res = await authenticatedFetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async placeOrder(data: any) {
    const res = await authenticatedFetch(`${API_BASE}/products/order`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMyOrders() {
    const res = await authenticatedFetch(`${API_BASE}/products/orders/my-orders`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getSellerOrders() {
    const res = await authenticatedFetch(`${API_BASE}/products/orders/seller-orders`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateOrderMeeting(orderId: string, status: 'confirmed' | 'declined') {
    const res = await authenticatedFetch(`${API_BASE}/products/orders/${orderId}/meeting`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Crop Listings & Mandi
  async getCropListings(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/crop-listings${query ? `?${query}` : ''}`);
    return res.json();
  },

  async getCropListingById(id: string) {
    const res = await fetch(`${API_BASE}/crop-listings/${id}`);
    return res.json();
  },

  async getMyCropOffers() {
    const res = await authenticatedFetch(`${API_BASE}/crop-listings/my-offers`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getMyCropPlans() {
    const res = await authenticatedFetch(`${API_BASE}/farm-management/plans`, { headers: getAuthHeaders() });
    return res.json();
  },

  async createCropPlan(data: any) {
    const res = await authenticatedFetch(`${API_BASE}/farm-management/plans`, {
      method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data)
    });
    return res.json();
  },

  async addCropPlanExpense(planId: string, data: any) {
    const res = await authenticatedFetch(`${API_BASE}/farm-management/plans/${planId}/expenses`, {
      method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data)
    });
    return res.json();
  },

  async addCropPlanActivity(planId: string, data: any) {
    const res = await authenticatedFetch(`${API_BASE}/farm-management/plans/${planId}/activities`, {
      method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data)
    });
    return res.json();
  },

  async createCropListing(data: any) {
    const res = await authenticatedFetch(`${API_BASE}/crop-listings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async submitOffer(listingId: string, data: any) {
    const res = await authenticatedFetch(`${API_BASE}/crop-listings/${listingId}/offers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateOfferStatus(offerId: string, status: string, farmerResponseNote?: string) {
    const res = await authenticatedFetch(`${API_BASE}/crop-listings/offers/${offerId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, farmerResponseNote })
    });
    return res.json();
  },

  async updateOfferMeeting(offerId: string, status: 'confirmed' | 'declined') {
    const res = await authenticatedFetch(`${API_BASE}/crop-listings/offers/${offerId}/meeting`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Online Mandi Wholesale Prices & Trends
  async getMandiPrices(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/mandi-prices${query ? `?${query}` : ''}`);
    return res.json();
  },

  async getMandiStates() {
    const res = await fetch(`${API_BASE}/mandi-prices/states`);
    return res.json();
  },

  async getMandiCommodities(params?: { state?: string; market?: string }) {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_BASE}/mandi-prices/commodities${query ? `?${query}` : ''}`);
    return res.json();
  },

  async getMandiMarkets(state: string) {
    const res = await fetch(`${API_BASE}/mandi-prices/markets?state=${encodeURIComponent(state)}`);
    return res.json();
  },

  async getMandiPriceHistory(params: { state: string; commodity: string; market?: string; from?: string; to?: string }) {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_BASE}/mandi-prices/history?${query}`);
    return res.json();
  },

  // Equipment
  async getEquipment(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/equipment${query ? `?${query}` : ''}`);
    return res.json();
  },

  async getEquipmentById(id: string) {
    const res = await fetch(`${API_BASE}/equipment/${id}`);
    return res.json();
  },

  async createEquipment(data: any) {
    const res = await authenticatedFetch(`${API_BASE}/equipment`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async bookEquipment(id: string, data: any) {
    const res = await authenticatedFetch(`${API_BASE}/equipment/${id}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMyBookings() {
    const res = await authenticatedFetch(`${API_BASE}/equipment/bookings/my-bookings`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getOwnerBookings() {
    const res = await authenticatedFetch(`${API_BASE}/equipment/bookings/owner-bookings`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateBookingStatus(id: string, status: string) {
    const res = await authenticatedFetch(`${API_BASE}/equipment/bookings/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Experts
  async getExperts(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/experts${query ? `?${query}` : ''}`);
    return res.json();
  },

  async getExpertById(id: string) {
    const res = await fetch(`${API_BASE}/experts/${id}`);
    return res.json();
  },

  async bookAppointment(expertId: string, data: any) {
    const res = await authenticatedFetch(`${API_BASE}/experts/${expertId}/appointments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMyAppointments() {
    const res = await authenticatedFetch(`${API_BASE}/experts/appointments/my-appointments`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getExpertAppointments() {
    const res = await authenticatedFetch(`${API_BASE}/experts/appointments/expert-appointments`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateAppointmentStatus(id: string, data: any) {
    const res = await authenticatedFetch(`${API_BASE}/experts/appointments/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // AI Crop Doctor
  async screenLeaf(formData: FormData) {
    const res = await authenticatedFetch(`${API_BASE}/diagnosis/screen`, {
      method: 'POST',
      body: formData
    });
    return res.json();
  },

  async getDiagnosisHistory() {
    const res = await authenticatedFetch(`${API_BASE}/diagnosis/history`);
    return res.json();
  },

  async getDiagnosisById(id: string) {
    const res = await authenticatedFetch(`${API_BASE}/diagnosis/${id}`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Weather & Reminders
  async getWeather(district = 'Dharwad', state = 'Karnataka') {
    const res = await fetch(`${API_BASE}/weather/current?district=${district}&state=${state}`);
    return res.json();
  },

  async getReminders() {
    const res = await authenticatedFetch(`${API_BASE}/weather/reminders`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Schemes
  async getSchemes(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/schemes${query ? `?${query}` : ''}`);
    return res.json();
  },

  async getSchemeById(id: string) {
    const res = await fetch(`${API_BASE}/schemes/${id}`);
    return res.json();
  },

  // Notifications
  async getNotifications() {
    const res = await authenticatedFetch(`${API_BASE}/notifications`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async markNotificationsRead() {
    const res = await authenticatedFetch(`${API_BASE}/notifications/mark-read`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Admin
  async getAdminStats() {
    const res = await authenticatedFetch(`${API_BASE}/admin/stats`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getAdminUsers(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await authenticatedFetch(`${API_BASE}/admin/users${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async verifyUser(userId: string, isVerified: boolean) {
    const res = await authenticatedFetch(`${API_BASE}/admin/users/${userId}/verify`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ isVerified })
    });
    return res.json();
  },

  async getAdminDoctorApplications() {
    const res = await authenticatedFetch(`${API_BASE}/admin/doctors/applications`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async reviewDoctorApplication(id: string, status: 'approved' | 'rejected') {
    const res = await authenticatedFetch(`${API_BASE}/admin/doctors/applications/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  async getAdminReports() {
    const res = await authenticatedFetch(`${API_BASE}/admin/reports`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // AI Farming Assistant (Gemini)
  async askAIAssistant(data: { query: string; history?: Array<{ role: 'user' | 'model'; text: string }>; language?: SupportedLanguage; role?: string }) {
    const res = await authenticatedFetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getAIStatus() {
    const res = await fetch(`${API_BASE}/ai/status`);
    return res.json();
  }
};
