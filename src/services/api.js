import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor - add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            // Handle 401 - unauthorized (token expired or invalid)
            if (error.response.status === 401 || error.response.status === 403) {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth API calls
export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
};

// Upload API - multipart/form-data for Cloudinary
export const uploadAPI = {
    uploadImage: (formData) => api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

// User API calls
export const userAPI = {
    getAllUsers: () => api.get('/users'),
    deleteUser: (id) => api.delete(`/users/${id}`),
};

// Todo API calls
export const todoAPI = {
    getTodos: () => api.get('/todos'),
    createTodo: (todoData) => api.post('/todos', todoData),
    updateTodo: (id, todoData) => api.put(`/todos/${id}`, todoData),
    deleteTodo: (id) => api.delete(`/todos/${id}`),
};

// Token utilities
export const tokenUtils = {
    setToken: (token) => localStorage.setItem('token', token),
    getToken: () => localStorage.getItem('token'),
    removeToken: () => localStorage.removeItem('token'),
    isAuthenticated: () => !!localStorage.getItem('token'),
};

export default api;
