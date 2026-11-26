import axios from 'axios';

// Get CSRF token from cookie if available
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

const api = axios.create({
  baseURL: '/api/',
  timeout: 85000,
  headers: {
    'Content-Type': 'application/json',
    'X-CSRFToken': getCookie('csrftoken') || '',
  },
  withCredentials: true,
});

// Refresh CSRF token dynamically on every request
api.interceptors.request.use((config) => {
  const token = getCookie('csrftoken');
  if (token) {
    config.headers['X-CSRFToken'] = token;
  }
  return config;
});

export default api;
