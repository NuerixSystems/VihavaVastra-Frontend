import { api } from './api';

export const fetchWishlist = async () => {
  const response = await api('/wishlist');
  const rows = Array.isArray(response) ? response
    : response?.wishlist ?? response?.items ?? response?.data?.wishlist ?? response?.data ?? [];
  return {
    ...(!Array.isArray(response) ? response : {}),
    wishlist: (Array.isArray(rows) ? rows : []).map((item) => ({
      ...item,
      product_id: item.product_id ?? item.productId ?? item.product?.id ?? item.id,
    })).filter((item) => item.product_id != null),
  };
};
export const addWishlistItem = (productId) =>
  api(`/wishlist/${Number(productId)}`, { method: 'POST' });
export const removeWishlistItem = (productId) =>
  api(`/wishlist/${Number(productId)}`, { method: 'DELETE' });
