import { API_URL } from './api';

export const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n || 0);
export const dateTime = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
export const shortId = (id) => `#${String(id).slice(-8).toUpperCase()}`;

const PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='%23e3e8ee'/><text x='50%' y='50%' fill='%238a96a6' font-family='sans-serif' font-size='18' text-anchor='middle'>No image</text></svg>";
export const imageUrl = (p) => (!p ? PLACEHOLDER : p.startsWith('http') ? p : `${API_URL}${p}`);
