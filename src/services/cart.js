
import { api } from './api';
import { getToken } from './session';

export const serverCartEnabled = () => Boolean(getToken());

export async function fetchServerCart() {
  if (!serverCartEnabled()) return null;

  return api('/cart');
}

export const serverAddItem = ({
  productId,
  designId = null,
  variantId = null,
  size = null,
  color = null,
  fabric = null,
  qty = 1,
}) => {
  const body = {
    productId: String(productId),
    designId,
    qty: Number(qty),
  };

  if (variantId != null) {
    body.variantId = variantId;
    body.variant_id = variantId;
  }

  if (size != null && size !== '') {
    body.size = size;
  }

  if (color != null && color !== '') {
    body.color = color;
  }

  if (fabric != null && fabric !== '') {
    body.fabric = fabric;
  }

  return api('/cart/items', {
    method: 'POST',
    body,
  });
};

export const serverUpdateItem = (itemId, qty) =>
  api(`/cart/items/${itemId}`, {
    method: 'PATCH',
    body: {
      qty: Number(qty),
    },
  });

export const serverRemoveItem = (itemId) =>
  api(`/cart/items/${itemId}`, {
    method: 'DELETE',
  });

export async function serverClearCart() {
  if (!getToken()) return null;

  return api('/cart', {
    method: 'DELETE',
  });
}

export async function migrateGuestCartToServer(lines) {
  let cart = null;

  for (const line of lines || []) {
    try {
      cart = await serverAddItem({
        productId: line.id,
        designId: line.designId ?? null,
        variantId: line.variantId ?? null,
        size: line.size ?? null,
        color: line.color ?? null,
        fabric: line.fabric ?? null,
        qty: line.qty || 1,
      });
    } catch (error) {
      console.error(
        'Could not migrate cart item:',
        line.id,
        error.message
      );
    }
  }

  return cart;
}
