import { api } from './api';
import { getToken } from './session';

export const serverCartEnabled = () => Boolean(getToken());

export async function fetchServerCart() {
  if (!serverCartEnabled()) return null;
  return api('/cart');
}

// Always forward the selected variant ID. The backend expects variant_id.
export const serverAddItem = ({
  productId,
  designId = null,
  variantId = null,
  qty = 1,
}) =>
  api('/cart/items', {
    method: 'POST',
    body: {
      productId: String(productId),
      designId,
      variant_id: variantId == null ? null : Number(variantId),
      qty: Number(qty),
    },
  });

export const serverUpdateItem = (itemId, qty) =>
  api(`/cart/items/${itemId}`, {
    method: 'PATCH',
    body: { qty: Number(qty) },
  });

export const serverRemoveItem = (itemId) =>
  api(`/cart/items/${itemId}`, { method: 'DELETE' });

export async function serverClearCart() {
  if (!getToken()) return null;
  return api('/cart', { method: 'DELETE' });
}

export async function migrateGuestCartToServer(lines) {
  let cart = null;

  for (const line of lines || []) {
    try {
      cart = await serverAddItem({
        productId: line.id,
        designId: line.designId ?? null,
        variantId: line.variantId ?? line.variant_id ?? null,
        qty: line.qty || 1,
      });
    } catch {
      // Stock or variant availability may have changed since the guest cart was saved.
    }
  }

  return cart;
}
