// Implicit se folosește serverul local. Pentru alt server, setează VITE_API_URL la build
// sau într-un fișier frontend/.env.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
export const QUOTES_URL = `${API_URL}/api/quotes`;
export const AUTH_URL = `${API_URL}/api/auth`;

// `credentials: 'include'` trimite și primește cookie-ul de autentificare
export const apiFetch = (url, options = {}) => fetch(url, { ...options, credentials: 'include' });
