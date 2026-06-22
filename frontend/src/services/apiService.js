import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests automatically
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 - redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ===== AUTH SERVICES =====
export const authService = {
  register: (username, phone, password) =>
    apiClient.post("/auth/register", { username, phone, password }),

  login: (phone, password) =>
    apiClient.post("/auth/login", { phone, password }),

  getCurrentUser: () => apiClient.get("/auth/profile"),

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

// ===== BOOKING SERVICES =====
export const bookingService = {
  createBooking: (data) => apiClient.post("/bookings", data),

  getUserBookings: (userId) =>
    apiClient.get(`/bookings/user/${userId}`),

  getBookingById: (id) => apiClient.get(`/bookings/${id}`),

  updateBooking: (id, data) => apiClient.put(`/bookings/${id}`, data),

  deleteBooking: (id) => apiClient.delete(`/bookings/${id}`),

  getAllBookings: () => apiClient.get("/bookings"),
};

// ===== SELLING SERVICES =====
export const sellingService = {
  createSellRequest: (data) => apiClient.post("/sell-request", data),

  getUserSellRequests: (userId) =>
    apiClient.get(`/sell-requests/user/${userId}`),

  getSellRequestById: (id) => apiClient.get(`/sell-requests/${id}`),

  updateSellRequest: (id, data) =>
    apiClient.put(`/sell-requests/${id}`, data),

  deleteSellRequest: (id) => apiClient.delete(`/sell-requests/${id}`),

  getAllSellRequests: () => apiClient.get("/sell-requests"),
};

// ===== ORDER SERVICES =====
export const orderService = {
  createOrder: (data) => apiClient.post("/order", data),

  getUserOrders: (userId) => apiClient.get(`/orders/user/${userId}`),

  getOrderById: (id) => apiClient.get(`/orders/${id}`),

  updateOrder: (id, data) => apiClient.put(`/orders/${id}`, data),

  deleteOrder: (id) => apiClient.delete(`/orders/${id}`),

  getAllOrders: () => apiClient.get("/orders"),
};

// ===== WHATSAPP SERVICES =====
export const whatsappService = {
  getStatus: () => apiClient.get("/whatsapp/status"),

  sendTestMessage: (phone) =>
    apiClient.post("/whatsapp/test-message", { phone }),
};

// ===== MARKETPLACE SERVICES =====
export const marketplaceService = {
  getMarketplaceItems: () => apiClient.get("/marketplace"),

  getMarketplaceItemById: (id) => apiClient.get(`/marketplace/${id}`),

  createMarketplaceItem: (data) =>
    apiClient.post("/marketplace", data),

  updateMarketplaceItem: (id, data) =>
    apiClient.put(`/marketplace/${id}`, data),

  deleteMarketplaceItem: (id) =>
    apiClient.delete(`/marketplace/${id}`),
};

// ===== RICE TYPES SERVICES =====
export const riceTypeService = {
  getRiceTypes: () => apiClient.get("/rice-types"),

  getRiceTypeById: (id) => apiClient.get(`/rice-types/${id}`),

  createRiceType: (data) => apiClient.post("/rice-types", data),

  updateRiceType: (id, data) =>
    apiClient.put(`/rice-types/${id}`, data),

  deleteRiceType: (id) => apiClient.delete(`/rice-types/${id}`),
};

// ===== PADDY TYPES SERVICES =====
export const paddyTypeService = {
  getPaddyTypes: () => apiClient.get("/paddy-types"),

  getPaddyTypeById: (id) => apiClient.get(`/paddy-types/${id}`),

  createPaddyType: (data) => apiClient.post("/paddy-types", data),

  updatePaddyType: (id, data) =>
    apiClient.put(`/paddy-types/${id}`, data),

  deletePaddyType: (id) => apiClient.delete(`/paddy-types/${id}`),
};

// ===== RICE MILL SERVICES =====
export const riceMillService = {
  getRiceMills: () => apiClient.get("/rice-mills"),

  getRiceMillById: (id) => apiClient.get(`/rice-mills/${id}`),

  createRiceMill: (data) => apiClient.post("/rice-mills", data),

  updateRiceMill: (id, data) =>
    apiClient.put(`/rice-mills/${id}`, data),

  deleteRiceMill: (id) => apiClient.delete(`/rice-mills/${id}`),
};

export default apiClient;
