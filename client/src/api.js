// The React app communicates ONLY with the Express backend.
// It never calls DummyJSON directly.
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

// Products
export function fetchProducts(limit = 30, skip = 0) {
  return request(`/products?limit=${limit}&skip=${skip}`);
}

export function fetchProductById(id) {
  return request(`/products/${id}`);
}

export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

// Cart
export function fetchCart() {
  return request('/cart');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(productId, quantity) {
  return request(`/cart/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(productId) {
  return request(`/cart/${productId}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}

export function fetchCartSummary() {
  return request('/cart/summary');
}

// User Profile & Orders
export function fetchProfile() {
  return request('/profile');
}

export function saveProfile(profile) {
  return request('/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export function fetchOrders() {
  return request('/orders');
}

export function placeOrder(customer) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify({ customer }),
  });
}

// AI Chat & Support
export function sendSupportMessage(message, history = []) {
  return request('/support/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history }),
  });
}
