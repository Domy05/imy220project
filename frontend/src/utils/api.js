// API utility functions for making HTTP requests

const API_BASE_URL = 'http://localhost:3001/api';

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Don't set Content-Type for FormData - let browser handle it
  const headers = {};
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  
  const config = {
    headers: {
      ...headers,
      ...options.headers,
    },
    credentials: 'include',
    ...options,
  };

  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

// User API
export const userAPI = {
  getById: (id) => apiRequest(`/users/${id}`),
  getProfile: () => apiRequest('/users/profile'),
  updateProfile: (data) => {
    // Handle both FormData and JSON
    if (data instanceof FormData) {
      return apiRequest('/users/profile', {
        method: 'PUT',
        body: data,
      });
    } else {
      return apiRequest('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    }
  },
  searchUsers: (query) => apiRequest(`/search/users?q=${encodeURIComponent(query)}`),
};

// Project API
export const projectAPI = {
  getAll: () => apiRequest('/projects'),
  getById: (id) => apiRequest(`/projects/${id}`),
  create: (data) => apiRequest('/projects', {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data),
  }),
  update: (id, data) => apiRequest(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiRequest(`/projects/${id}`, {
    method: 'DELETE',
  }),
  checkout: (id) => apiRequest(`/projects/${id}/checkout`, {
    method: 'POST',
  }),
  checkin: (id) => apiRequest(`/projects/${id}/checkin`, {
    method: 'POST',
  }),
  cancelCheckout: (id) => apiRequest(`/projects/${id}/cancel-checkout`, {
    method: 'POST',
  }),
  searchProjects: (query) => apiRequest(`/search/projects?q=${encodeURIComponent(query)}`),
};

// Posts/Feed API
export const postsAPI = {
  getAll: () => apiRequest('/posts'),
  getById: (id) => apiRequest(`/posts/${id}`),
  getByProject: (projectId) => apiRequest(`/posts/project/${projectId}`),
  create: (data) => apiRequest('/posts', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiRequest(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiRequest(`/posts/${id}`, {
    method: 'DELETE',
  }),
  getFeed: () => apiRequest('/posts/feed'),
};

// Check-ins API
export const checkinsAPI = {
  getAll: () => apiRequest('/checkins'),
  getByProject: (projectId) => apiRequest(`/checkins/project/${projectId}`),
  create: (data) => apiRequest('/checkins', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Search API
export const searchAPI = {
  search: (query, type = 'all') => apiRequest(`/search?q=${encodeURIComponent(query)}&type=${type}`),
};

export default {
  userAPI,
  projectAPI,
  postsAPI,
  checkinsAPI,
  searchAPI,
};