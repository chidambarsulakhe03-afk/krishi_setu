const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('kisan_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Auth
  async login(loginId: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId, password })
    });
    return res.json();
  },

  async register(data: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateProfile(data: any) {
    const res = await fetch(`${API_BASE}/users/profile`, {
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

  async getProductById(id: string) {
    const res = await fetch(`${API_BASE}/products/${id}`);
    return res.json();
  },

  async createProduct(data: any) {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async placeOrder(data: any) {
    const res = await fetch(`${API_BASE}/products/order`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMyOrders() {
    const res = await fetch(`${API_BASE}/products/orders/my-orders`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getSellerOrders() {
    const res = await fetch(`${API_BASE}/products/orders/seller-orders`, {
      headers: getAuthHeaders()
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

  async createCropListing(data: any) {
    const res = await fetch(`${API_BASE}/crop-listings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async submitOffer(listingId: string, data: any) {
    const res = await fetch(`${API_BASE}/crop-listings/${listingId}/offers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateOfferStatus(offerId: string, status: string, farmerResponseNote?: string) {
    const res = await fetch(`${API_BASE}/crop-listings/offers/${offerId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, farmerResponseNote })
    });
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
    const res = await fetch(`${API_BASE}/equipment`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async bookEquipment(id: string, data: any) {
    const res = await fetch(`${API_BASE}/equipment/${id}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMyBookings() {
    const res = await fetch(`${API_BASE}/equipment/bookings/my-bookings`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getOwnerBookings() {
    const res = await fetch(`${API_BASE}/equipment/bookings/owner-bookings`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateBookingStatus(id: string, status: string) {
    const res = await fetch(`${API_BASE}/equipment/bookings/${id}/status`, {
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
    const res = await fetch(`${API_BASE}/experts/${expertId}/appointments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMyAppointments() {
    const res = await fetch(`${API_BASE}/experts/appointments/my-appointments`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getExpertAppointments() {
    const res = await fetch(`${API_BASE}/experts/appointments/expert-appointments`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateAppointmentStatus(id: string, data: any) {
    const res = await fetch(`${API_BASE}/experts/appointments/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // AI Crop Doctor
  async screenLeaf(formData: FormData) {
    const token = localStorage.getItem('kisan_token');
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}/diagnosis/screen`, {
      method: 'POST',
      headers,
      body: formData
    });
    return res.json();
  },

  async getDiagnosisHistory() {
    const res = await fetch(`${API_BASE}/diagnosis/history`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getDiagnosisById(id: string) {
    const res = await fetch(`${API_BASE}/diagnosis/${id}`, {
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
    const res = await fetch(`${API_BASE}/weather/reminders`, {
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
    const res = await fetch(`${API_BASE}/notifications`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async markNotificationsRead() {
    const res = await fetch(`${API_BASE}/notifications/mark-read`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Admin
  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getAdminUsers(params?: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/admin/users${query ? `?${query}` : ''}`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async verifyUser(userId: string, isVerified: boolean) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/verify`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ isVerified })
    });
    return res.json();
  },

  async getAdminReports() {
    const res = await fetch(`${API_BASE}/admin/reports`, {
      headers: getAuthHeaders()
    });
    return res.json();
  }
};
