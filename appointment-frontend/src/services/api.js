import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');

      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.clear();
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ==========================================
// Auth API
// ==========================================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
};

// ==========================================
// Doctor API
// ==========================================
export const doctorAPI = {
  getAll: () => api.get('/doctors'),
  getById: (id) => api.get(`/doctors/${id}`),
  getAvailableSlots: (id) => api.get(`/doctors/${id}/slots`),
  getMySlots: () => api.get('/doctors/my/slots'),
  createSlot: (data) => api.post('/doctors/slots', data),
  deleteSlot: (slotId) => api.delete(`/doctors/slots/${slotId}`),
};

// ==========================================
// Appointment API
// ==========================================
export const appointmentAPI = {
  create: (data) => api.post('/appointments', data),
  getMy: () => api.get('/appointments/my'),
  reschedule: (id, data) => api.put(`/appointments/${id}`, data),
  cancel: (id) => api.delete(`/appointments/${id}`),
};

// ==========================================
// Admin API
// ==========================================
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getDoctors: () => api.get('/admin/users/doctors'),
  getPatients: () => api.get('/admin/users/patients'),
  createDoctor: (data) => api.post('/admin/doctors', data),
  toggleUser: (id) => api.put(`/admin/users/${id}/toggle`),
  deleteDoctor: (id) => api.delete(`/admin/doctors/${id}`),
  getAuditLogs: () => api.get('/admin/audit-logs'),
};

export default api;
