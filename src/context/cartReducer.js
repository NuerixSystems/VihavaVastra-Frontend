
import { CART } from '../config';

// Keep separate cart lines for different designs and variants.
export const lineKey = (id, designId, variantId = null) => {
  const key = designId
    ? `${id}::${designId}`
    : String(id);

  return variantId == null
    ? key
    : `${key}::${variantId}`;
};

export const clampQty = (
  value,
  max = CART.maxQtyPerLine
) => {
  const whole = Math.floor(Number(value));

  return Number.isFinite(whole)
    ? Math.min(max, Math.max(1, whole))
    : 1;
};

export const initialState = {
  cart: [],
  wishlist: [],
};

/**
 * Normalise previously saved cart data.
 * Also supports old cart records without variant attributes.
 */
export function sanitizeSaved(saved) {
  if (
    !saved ||
    !Array.isArray(saved.cart) ||
    !Array.isArray(saved.wishlist)
  ) {
    return initialState;
  }

  const cart = saved.cart
    .filter(
      (item) =>
        item &&
        (typeof item.id === 'string' ||
          typeof item.id === 'number')
    )
    .map((item) => {
      const id = String(item.id);
      const designId = item.designId || null;
      const variantId =
        item.variantId ?? item.variant_id ?? null;

      return {
        key: lineKey(id, designId, variantId),
        id,
        designId,
        variantId,
        size: item.size ?? item.size_name ?? null,
        color: item.color ?? item.color_name ?? null,
        fabric: item.fabric ?? item.fabric_name ?? null,
        qty: clampQty(item.qty),
      };
    });

  return {
    cart,
    wishlist: saved.wishlist.filter(
      (item) => typeof item === 'string'
    ),
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'cart/add': {
      const id = String(action.id);
      const designId = action.designId || null;
      const variantId = action.variantId ?? null;

      const key = lineKey(id, designId, variantId);

      const found = state.cart.find(
        (item) => item.key === key
      );

      const size = action.size ?? null;
      const color = action.color ?? null;
      const fabric = action.fabric ?? null;

      if (found) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.key === key
              ? {
                  ...item,
                  size: size ?? item.size ?? null,
                  color: color ?? item.color ?? null,
                  fabric: fabric ?? item.fabric ?? null,
                  qty: clampQty(
                    item.qty + (action.qty || 1)
                  ),
                }
              : item
          ),
        };
      }

      return {
        ...state,
        cart: [
          ...state.cart,
          {
            key,
            id,
            designId,
            variantId,
            size,
            color,
            fabric,
            qty: clampQty(action.qty || 1),
          },
        ],
      };
    }

    case 'cart/setQty': {
      if (action.qty < 1) {
        return {
          ...state,
          cart: state.cart.filter(
            (item) => item.key !== action.key
          ),
        };
      }

      return {
        ...state,
        cart: state.cart.map((item) =>
          item.key === action.key
            ? {
                ...item,
                qty: clampQty(action.qty),
              }
            : item
        ),
      };
    }

    case 'cart/remove':
      return {
        ...state,
        cart: state.cart.filter(
          (item) => item.key !== action.key
        ),
      };

    case 'cart/clear':
      return {
        ...state,
        cart: [],
      };

    case 'wishlist/toggle': {
      const exists = state.wishlist.includes(action.id);

      return {
        ...state,
        wishlist: exists
          ? state.wishlist.filter(
              (item) => item !== action.id
            )
          : [...state.wishlist, action.id],
      };
    }

    case 'wishlist/set':
      return {
        ...state,
        wishlist: (action.wishlist || []).filter(
          (item) => typeof item === 'string'
        ),
      };

    default:
      return state;
  }
}
