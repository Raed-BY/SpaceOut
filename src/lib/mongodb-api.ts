const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Get auth token
const getToken = () => localStorage.getItem('mongodb_token');

// API request helper
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

// Products API
export const productsAPI = {
  getAll: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    return apiRequest(`/products?${params.toString()}`);
  },
  getById: (id: string) => apiRequest(`/products/${id}`),
  create: (data: any) => apiRequest('/products', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiRequest(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
  getMyProducts: () => apiRequest('/products/seller/my-products'),
};

// Categories API
export const categoriesAPI = {
  getAll: () => apiRequest('/categories'),
};

// Orders API
export const ordersAPI = {
  getMyOrders: () => apiRequest('/orders/my-orders'),
  createFromCart: (data?: any) => apiRequest('/orders/create-from-cart', { method: 'POST', body: JSON.stringify(data || {}) }),
  getAll: () => apiRequest('/orders/all'),
  getSellerOrders: () => apiRequest('/orders/seller/my-orders'),
};

// Cart API
export const cartAPI = {
  get: () => apiRequest('/cart'),
  add: (productId: string, quantity: number = 1) => 
    apiRequest('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  update: (id: string, quantity: number) => 
    apiRequest(`/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  remove: (id: string) => apiRequest(`/cart/${id}`, { method: 'DELETE' }),
  clear: () => apiRequest('/cart', { method: 'DELETE' }),
};

// Users API
export const usersAPI = {
  getAll: () => apiRequest('/users'),
  getById: (id: string) => apiRequest(`/users/${id}`),
  update: (id: string, data: any) => apiRequest(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateRole: (id: string, role: string) => 
    apiRequest(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  toggleBlock: (id: string) => apiRequest(`/users/${id}/block`, { method: 'PATCH' }),
};


