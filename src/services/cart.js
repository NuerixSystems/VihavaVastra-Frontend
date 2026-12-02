import { api, ApiError } from './api';
import { getToken } from './session';

export const serverCartEnabled = () => Boolean(getToken());
export async function fetchServerCart() {
  if (!serverCartEnabled()) return null;
  try { return await api('/cart/'); }
  catch (error) { if (error instanceof ApiError && error.status === 401) return null; throw error; }
}
export const serverAddItem = ({ productId, qty = 1 }) =>
  api('/cart/items', { method: 'POST', body: { product_id: Number(productId), quantity: Number(qty) } });
export const serverUpdateItem = (itemId, qty) =>
  api(`/cart/items/${itemId}`, { method: 'PUT', body: { quantity: Number(qty) } });
export const serverRemoveItem = (itemId) => api(`/cart/items/${itemId}`, { method: 'DELETE' });
export async function serverClearCart() {
  if (!getToken()) return null;
  return api('/cart/', { method: 'DELETE' });
}
export async function migrateGuestCartToServer(lines) {
  let cart = null;
  for (const line of lines || []) {
    try { cart = await serverAddItem({ productId: line.id, qty: line.qty || 1 }); } catch { /* stock may have changed */ }
  }
  return cart;
}
