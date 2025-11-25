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
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;
    const currentPath = window.location.pathname;

    if (status === 401) {
      // 1) Don't redirect if this 401 came from login/register itself
      if (url?.includes('/users/login') || url?.includes('/users/register')) {
        return Promise.reject(error);
      }

      // 2) Don't redirect if we are already on the login page
      if (currentPath !== '/login') {
        window.location.href = '/login';
      }

      // If already on /login, just let the error propagate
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
