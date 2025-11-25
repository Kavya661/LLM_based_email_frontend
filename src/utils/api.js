import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'https://llm-based-email-backend.onrender.com/api',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // Important for cookies
});

// Add a response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (userData) => api.post('/users/register', userData),
  login: (userData) => api.post('/users/login', userData),
  logout: () => api.post('/users/logout'),
  logoutAll: () => api.post('/users/logout-all'),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  changePassword: (passwordData) => api.put('/users/change-password', passwordData)
};

// Email endpoints
export const emailAPI = {
  getEmails: () => api.get('/emails'),
  getEmail: (id) => api.get(`/emails/${id}`),
  sendEmail: (emailData) => api.post('/users/send-email', emailData),
  startAgentConversation: (data) => api.post('/emails/agent/conversation', data)
};

export default api;