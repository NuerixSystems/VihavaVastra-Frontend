import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { CART } from '../config';
import { apiEnabled } from '../services/api';
import { getProductById } from '../services/catalog';
import { getSession, getToken, subscribeSession } from '../services/session';
import {
  fetchServerCart,
  serverAddItem,
  serverRemoveItem,
  serverUpdateItem,
  serverClearCart,
} from '../services/cart';
import { initialState, lineKey, reducer, sanitizeSaved } from './cartReducer';

const storagePrefix = import.meta.env.VITE_ISOLATED_DEMO === '1'
  ? 'vihana-vastra:isolated-demo'
  : 'vihana-vastra';
const STORAGE_KEY = `${storagePrefix}:store:v1`;
const WISHLIST_STORAGE_KEY = `${storagePrefix}:wishlist:v1`;

function getWishlistStorageKey() {
  const customer = getSession()?.customer;
  const customerId = customer?.id ?? customer?.email;
  return customerId == null
    ? null
    : `${WISHLIST_STORAGE_KEY}:${encodeURIComponent(String(customerId))}`;
}

function loadWishlist(key) {
  if (!key) return [];
  try {
    const wishlist = JSON.parse(localStorage.getItem(key));
    return Array.isArray(wishlist) ? wishlist.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function load() {
  try {
    const state = sanitizeSaved(JSON.parse(localStorage.getItem(STORAGE_KEY)));
    const wishlistKey = getWishlistStorageKey();
    return wishlistKey ? { ...state, wishlist: loadWishlist(wishlistKey) } : state;
  } catch {
    /* storage unavailable or corrupt — start fresh */
  }
  return initialState;
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  // ---- ALL HOOKS FIRST (Rules of Hooks) ----
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [serverCart, setServerCart] = useState(null);
  const [cartError, setCartError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const cartRevision = useRef(0);
  const mutationInFlight = useRef(false);
  const busyRequests = useRef(0);

  const beginBusy = () => {
    busyRequests.current += 1;
    setBusy(true);
  };
  const endBusy = () => {
    busyRequests.current -= 1;
    setBusy(busyRequests.current > 0);
  };

  // Persist guest state to localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  // Load server cart on mount and on every session change.
  useEffect(() => {
    let cancelled = false;

    const loadServerCart = async () => {
      if (!apiEnabled() || !getToken()) {
        if (!cancelled) setServerCart(null);
        return;
      }
      const token = getToken();
      const revision = cartRevision.current;
      try {
        beginBusy();
        const cart = await fetchServerCart();
        if (!cancelled && token === getToken() && revision === cartRevision.current) {
          setServerCart(cart);
          setCartError('');
        }
      } catch (err) {
        if (!cancelled && token === getToken() && revision === cartRevision.current) {
          setCartError(err.message || 'Could not load your cart.');
        }
      } finally {
        endBusy();
      }
    };

    loadServerCart();

    const unsub = subscribeSession(() => {
      cartRevision.current += 1;
      setServerCart(null);
      // Logout UX: wipe in-memory cart immediately.
      if (!getToken()) {
        dispatch({ type: 'cart/clear' });
      }
      dispatch({ type: 'wishlist/set', wishlist: [] });
      // Re-run this effect on the next tick.
      setSessionKey((k) => k + 1);
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [sessionKey]);

  useEffect(() => {
    const key = getWishlistStorageKey();
    if (key) dispatch({ type: 'wishlist/set', wishlist: loadWishlist(key) });
  }, [sessionKey]);

  const isLoggedIn = useMemo(() => Boolean(getSession()), [sessionKey]);

  const value = useMemo(() => {
    let lines = [];

    // The backend may send camelCase (productId) or snake_case (product_id), and the cart may be
    // wrapped as { cart: {...} } or use `lines` instead of `items`. Accept all of them.
    const serverItems = Array.isArray(serverCart?.items)
      ? serverCart.items
      : Array.isArray(serverCart?.cart?.items)
        ? serverCart.cart.items
        : Array.isArray(serverCart?.lines)
          ? serverCart.lines
          : null;

    if (isLoggedIn && serverItems) {
      lines = serverItems.flatMap((item) => {
        // NOTE: never fall back to item.id here — that is the cart-row id, not the product id.
        const productId = item.productId ?? item.product_id ?? item.product?.id;
        const itemDesignId = item.designId ?? item.design_id ?? item.design?.id ?? null;
        const itemVariantId = item.variantId ?? item.variant_id ?? item.variant?.id ?? null;
        const product = getProductById(productId) || getProductById(String(productId));
        if (!product) {
          console.warn('[Store] cart item skipped, product not in catalog:', item);
          return [];
        }
        const design = itemDesignId
          ? product.designs.find((d) => d.id === itemDesignId) || null
          : null;
        if (itemDesignId && !design) return [];
        if (product.designs.length && !design) return [];
        const itemPrice = Number(item.price ?? item.unitPrice ?? item.unit_price ?? product.price);
        return [{
          key: lineKey(product.id, itemDesignId, itemVariantId),
          serverId: item.cart_item_id ?? item.id,
          product,
          design,
          variant: itemVariantId == null ? null : {
            id: itemVariantId,
            size: item.size ?? item.size_name ?? item.variant?.size ?? item.variant?.size_name ?? null,
            color: item.color ?? item.color_name ?? item.variant?.color ?? item.variant?.color_name ?? null,
            fabric: item.fabric ?? item.fabric_name ?? item.variant?.fabric ?? item.variant?.fabric_name ?? null,
          },
          price: Number.isFinite(itemPrice) ? itemPrice : product.price,
          qty: item.qty ?? item.quantity ?? 1,
        }];
      });
    } else if (!isLoggedIn) {
      lines = state.cart.flatMap((l) => {
        const product = getProductById(l.id);
        if (!product) return [];
        const design = l.designId
          ? product.designs.find((d) => d.id === l.designId) || null
          : null;
        if (l.designId && !design) return [];
        if (product.designs.length && !design) return [];
        return [{
          key: l.key,
          serverId: null,
          product,
          design,
          variant: null,
          price: product.price,
          qty: l.qty,
        }];
      });
    }

    const wishlistProducts = state.wishlist.map(getProductById).filter(Boolean);
    const qtyOf = (id, designId = null, variantId) => {
      if (variantId !== undefined) {
        return lines.find((l) => l.key === lineKey(id, designId, variantId))?.qty ?? 0;
      }
      return lines
        .filter((line) => line.product.id === String(id) && (line.design?.id ?? null) === (designId ?? null))
        .reduce((total, line) => total + line.qty, 0);
    };

    // ---- Actions ----

    const beginMutation = () => {
      if (mutationInFlight.current) return false;
      mutationInFlight.current = true;
      cartRevision.current += 1;
      return true;
    };
    const finishMutation = () => {
      cartRevision.current += 1;
      mutationInFlight.current = false;
    };

    const addToCart = async (id, designId = null, variantId = null, qty = 1) => {
      const product = getProductById(id);
      if (!product) return { ok: false, reason: 'not-found', message: 'This product is no longer available. Please refresh the page.' };
      const wantsDesign = product.designs.length > 0;
      if (wantsDesign && !product.designs.some((d) => d.id === designId)) {
        return { ok: false, reason: 'design-required' };
      }
      if (apiEnabled() && !getToken()) return { ok: false, reason: 'login-required' };

      const finalDesignId = wantsDesign ? designId : null;
      if (qtyOf(id, finalDesignId, variantId) >= CART.maxQtyPerLine) {
        return { ok: false, reason: 'max-qty', message: 'This item is already at the maximum quantity in your cart.' };
      }

      if (apiEnabled() && getToken()) {
        if (!beginMutation()) return { ok: false, reason: 'busy', message: 'Your cart is updating. Please try again.' };
        const token = getToken();
        beginBusy();
        try {
          const cart = await serverAddItem({
            productId: id,
            designId: finalDesignId,
            variantId,
            qty,
          });
          if (token !== getToken()) return { ok: false, reason: 'session-changed', message: 'Your session changed. Please try again.' };
          setServerCart(cart);
          setCartError('');
          return { ok: true };
        } catch (err) {
          if (token !== getToken()) return { ok: false, reason: 'session-changed', message: 'Your session changed. Please try again.' };
          const message = err.message || 'Could not add this item to your cart.';
          setCartError(message);
          return { ok: false, reason: 'server-error', message };
        } finally {
          finishMutation();
          endBusy();
        }
      }

      dispatch({ type: 'cart/add', id, designId: finalDesignId, variantId, qty });
      return { ok: true };
    };

    const setQty = (key, qty) => {
      const line = lines.find((l) => l.key === key);
      if (!line) return;
      if (isLoggedIn && line.serverId != null) {
        if (!beginMutation()) { setCartError('Your cart is updating. Please try again.'); return; }
        const token = getToken();
        beginBusy();
        const call = qty < 1
          ? serverRemoveItem(line.serverId)
          : serverUpdateItem(line.serverId, qty);
        call
          .then((cart) => { if (token === getToken()) { setServerCart(cart); setCartError(''); } })
          .catch((err) => { if (token === getToken()) setCartError(err.message || 'Could not update your cart.'); })
          .finally(() => { finishMutation(); endBusy(); });
        return;
      }
      dispatch({ type: 'cart/setQty', key, qty });
    };

    const removeFromCart = (key) => {
      const line = lines.find((l) => l.key === key);
      if (!line) return;
      if (isLoggedIn && line.serverId != null) {
        if (!beginMutation()) { setCartError('Your cart is updating. Please try again.'); return; }
        const token = getToken();
        beginBusy();
        serverRemoveItem(line.serverId)
          .then((cart) => { if (token === getToken()) { setServerCart(cart); setCartError(''); } })
          .catch((err) => { if (token === getToken()) setCartError(err.message || 'Could not update your cart.'); })
          .finally(() => { finishMutation(); endBusy(); });
        return;
      }
      dispatch({ type: 'cart/remove', key });
    };

    const clearCart = () => {
      if (getToken()) {
        if (!beginMutation()) { setCartError('Your cart is updating. Please try again.'); return; }
        const token = getToken();
        beginBusy();
        serverClearCart().then(() => { if (token === getToken()) { setServerCart({ items: [] }); setCartError(''); } })
          .catch((error) => { if (token === getToken()) setCartError(error.message || 'Could not clear your cart.'); })
          .finally(() => { finishMutation(); endBusy(); });
      } else {
        dispatch({ type: 'cart/clear' });
        setServerCart(null);
      }
    };

    const refreshCart = async () => {
      const token = getToken();
      const revision = ++cartRevision.current;
      try {
        const cart = await fetchServerCart();
        if (token === getToken() && revision === cartRevision.current) {
          setServerCart(cart);
          setCartError('');
        }
      } catch (error) {
        if (token === getToken() && revision === cartRevision.current) {
          setCartError(error.message || 'Could not refresh your cart.');
        }
      }
    };

    const toggleWishlist = (id) => {
      const productId = String(id);
      const exists = state.wishlist.includes(productId);
      const nextWishlist = exists
        ? state.wishlist.filter((savedId) => savedId !== productId)
        : [...state.wishlist, productId];
      dispatch({ type: 'wishlist/set', wishlist: nextWishlist });
      const wishlistKey = getWishlistStorageKey();
      if (wishlistKey) {
        try { localStorage.setItem(wishlistKey, JSON.stringify(nextWishlist)); } catch { /* ignore */ }
      }
    };

    const cartCount = lines.reduce((n, l) => n + l.qty, 0);
    const cartTotal = lines.reduce((sum, l) => sum + l.qty * l.price, 0);

    return {
      lines,
      wishlist: wishlistProducts,
      cartCount,
      cartTotal,
      wishlistCount: wishlistProducts.length,
      maxQty: CART.maxQtyPerLine,
      busy,
      cartError,
      isWishlisted: (id) => state.wishlist.includes(String(id)),
      isAtMax: (id, designId = null) => qtyOf(id, designId) >= CART.maxQtyPerLine,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      refreshCart,
      toggleWishlist,
    };
  }, [state, serverCart, busy, cartError, isLoggedIn, sessionKey]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}