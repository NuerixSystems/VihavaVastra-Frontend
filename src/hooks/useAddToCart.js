import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';

export const AFTER_ADD_PATH = '/cart';

/**
 * Adds a product with its selected design and variant.
 * Argument order: productId, designId, variantId, qty.
 */
export function useAddToCart() {
  const { addToCart } = useStore();
  const { open, setPendingAdd } = useUI();
  const navigate = useNavigate();

  return useCallback(async (id, designId = null, variantId = null, qty = 1) => {
    const result = await addToCart(id, designId, variantId, qty);

    if (result.ok) {
      navigate(AFTER_ADD_PATH);
    } else if (result.reason === 'login-required') {
      setPendingAdd({ id, designId, variantId, qty });
      open('login');
    }

    return result;
  }, [addToCart, navigate, open, setPendingAdd]);
}
