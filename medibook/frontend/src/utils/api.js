import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor to add token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('medibook_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('medibook_token');
      localStorage.removeItem('medibook_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  registerDoctor: (data) => API.post('/auth/register-doctor', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/update-profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
};

// Doctor APIs
export const doctorAPI = {
  getAll: (params) => API.get('/doctors', { params }),
  getById: (id) => API.get(`/doctors/${id}`),
  getSlots: (id, date) => API.get(`/doctors/${id}/slots`, { params: { date } }),
  getDashboard: () => API.get('/doctors/dashboard'),
  getAppointments: (params) => API.get('/doctors/appointments', { params }),
  updateProfile: (data) => API.put('/doctors/profile', data),
  updateSlots: (data) => API.put('/doctors/slots', data),
};

// Appointment APIs
export const appointmentAPI = {
  book: (data) => API.post('/appointments', data),
  getPatientAppointments: (params) => API.get('/appointments/patient', { params }),
  getAllAppointments: (params) => API.get('/appointments', { params }),
  getTodayAppointments: () => API.get('/appointments/today'),
  updateStatus: (id, data) => API.put(`/appointments/${id}/status`, data),
  cancel: (id, data) => API.put(`/appointments/${id}/cancel`, data),
  updateArrival: (id, data) => API.put(`/appointments/${id}/arrival`, data),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => API.get('/admin/dashboard'),
  getDoctors: (params) => API.get('/admin/doctors', { params }),
  approveDoctor: (id, data) => API.put(`/admin/doctors/${id}/approve`, data),
  getPatients: (params) => API.get('/admin/patients', { params }),
  toggleUser: (id) => API.put(`/admin/users/${id}/toggle`),
  getSpecializations: () => API.get('/admin/specializations'),
  createSpecialization: (data) => API.post('/admin/specializations', data),
  updateSpecialization: (id, data) => API.put(`/admin/specializations/${id}`, data),
  deleteSpecialization: (id) => API.delete(`/admin/specializations/${id}`),
};

// Review APIs
export const reviewAPI = {
  create: (data) => API.post('/reviews', data),
  getByDoctor: (doctorId) => API.get(`/reviews/doctor/${doctorId}`),
};

// Public
export const getSpecializations = () => API.get('/specializations');

export default API;
