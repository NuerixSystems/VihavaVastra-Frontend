
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';

import { CART } from '../config';
import { apiEnabled } from '../services/api';
import { getProductById } from '../services/catalog';
import { getSession, getToken, subscribeSession } from '../services/session';
import { fetchStoreOffers } from '../services/offers';

import {
  fetchServerCart,
  serverAddItem,
  serverRemoveItem,
  serverUpdateItem,
  serverClearCart,
} from '../services/cart';

import {
  initialState,
  lineKey,
  reducer,
  sanitizeSaved,
} from './cartReducer';

const storagePrefix =
  import.meta.env.VITE_ISOLATED_DEMO === '1'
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
    return Array.isArray(wishlist)
      ? wishlist.filter((id) => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function load() {
  try {
    const state = sanitizeSaved(
      JSON.parse(localStorage.getItem(STORAGE_KEY))
    );

    const wishlistKey = getWishlistStorageKey();

    return wishlistKey
      ? { ...state, wishlist: loadWishlist(wishlistKey) }
      : state;
  } catch {
    return initialState;
  }
}

function activeOfferForCart(offers, lines, cartSubtotal) {
  let best = null;

  for (const offer of Array.isArray(offers) ? offers : []) {
    const minimum = Number(offer.minimum_purchase) || 0;
    if (cartSubtotal < minimum) continue;

    const categoryIds = (offer.eligible_category_ids || [])
      .map(Number)
      .filter(Number.isFinite);
    const categorySet = new Set(categoryIds);
    const base = categorySet.size
      ? lines.reduce(
          (total, line) =>
            categorySet.has(Number(line.product.categoryId))
              ? total + line.qty * line.price
              : total,
          0
        )
      : cartSubtotal;

    if (base <= 0) continue;

    const percent = Number(offer.discount_percent) || 0;
    if (!best || percent > best.percent) {
      best = { percent, base };
    }
  }

  return best || { percent: 0, base: 0 };
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [serverCart, setServerCart] = useState(null);
  const [cartError, setCartError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const [storeOffers, setStoreOffers] = useState([]);
  const [offerError, setOfferError] = useState('');

  const cartRevision = useRef(0);
  const mutationInFlight = useRef(false);
  const busyRequests = useRef(0);
  const staleCleanupInFlight = useRef(null);

  const beginBusy = () => {
    busyRequests.current += 1;
    setBusy(true);
  };

  const endBusy = () => {
    busyRequests.current = Math.max(0, busyRequests.current - 1);
    setBusy(busyRequests.current > 0);
  };

  // Save guest cart.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors.
    }
  }, [state]);

  // Load server cart when session changes.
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

        let cart = await fetchServerCart();
        const serverItems = Array.isArray(cart?.items)
          ? cart.items
          : Array.isArray(cart?.cart?.items)
            ? cart.cart.items
            : Array.isArray(cart?.lines)
              ? cart.lines
              : [];
        const unavailableItems = serverItems.filter((item) => {
          const productId =
            item.productId ??
            item.product_id ??
            item.product?.id;

          return productId != null &&
            !getProductById(productId) &&
            !getProductById(String(productId));
        });

        if (unavailableItems.length) {
          if (!staleCleanupInFlight.current) {
            staleCleanupInFlight.current = Promise.all(
              unavailableItems.map(async (item) => {
                const itemId = item.cart_item_id ?? item.id;
                if (itemId == null) return;

                try {
                  await serverRemoveItem(itemId);
                } catch (error) {
                  if (error?.status !== 404) throw error;
                }
              })
            ).then(() => fetchServerCart());
          }

          try {
            cart = await staleCleanupInFlight.current;
          } finally {
            staleCleanupInFlight.current = null;
          }
        }

        if (
          !cancelled &&
          token === getToken() &&
          revision === cartRevision.current
        ) {
          setServerCart(cart);
          setCartError('');
        }
      } catch (err) {
        if (
          !cancelled &&
          token === getToken() &&
          revision === cartRevision.current
        ) {
          setCartError(err.message || 'Could not load your cart.');
        }
      } finally {
        endBusy();
      }
    };

    loadServerCart();

    const unsubscribe = subscribeSession(() => {
      cartRevision.current += 1;
      setServerCart(null);

      if (!getToken()) {
        dispatch({ type: 'cart/clear' });
      }

      dispatch({ type: 'wishlist/set', wishlist: [] });
      setSessionKey((key) => key + 1);
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [sessionKey]);

  useEffect(() => {
    let cancelled = false;

    if (!apiEnabled()) return () => {};

    fetchStoreOffers()
      .then((offers) => {
        if (cancelled) return;
        setStoreOffers(Array.isArray(offers) ? offers : []);
        setOfferError('');
      })
      .catch((err) => {
        if (!cancelled) {
          setOfferError(err.message || 'Could not load active offers.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const key = getWishlistStorageKey();

    if (key) {
      dispatch({
        type: 'wishlist/set',
        wishlist: loadWishlist(key),
      });
    }
  }, [sessionKey]);

  const isLoggedIn = useMemo(
    () => Boolean(getSession()),
    [sessionKey]
  );

  const value = useMemo(() => {
    let lines = [];

    const serverItems = Array.isArray(serverCart?.items)
      ? serverCart.items
      : Array.isArray(serverCart?.cart?.items)
        ? serverCart.cart.items
        : Array.isArray(serverCart?.lines)
          ? serverCart.lines
          : null;

    // Logged-in customer cart.
    if (isLoggedIn && serverItems) {
      lines = serverItems.flatMap((item) => {
        const productId =
          item.productId ??
          item.product_id ??
          item.product?.id;

        const itemDesignId =
          item.designId ??
          item.design_id ??
          item.design?.id ??
          null;

        const itemVariantId =
          item.variantId ??
          item.variant_id ??
          item.variant?.id ??
          null;

        const product =
          getProductById(productId) ||
          getProductById(String(productId));

        if (!product) {
          console.warn(
            '[Store] Cart item skipped, product not in catalog:',
            item
          );
          return [];
        }

        const design = itemDesignId
          ? product.designs.find(
              (designItem) =>
                String(designItem.id) === String(itemDesignId)
            ) || null
          : null;

        if (itemDesignId && !design) return [];
        if (product.designs.length && !design) return [];

        const size =
          item.size ??
          item.size_name ??
          item.variant?.size ??
          item.variant?.size_name ??
          null;

        const color =
          item.color ??
          item.color_name ??
          item.variant?.color ??
          item.variant?.color_name ??
          null;

        const fabric =
          item.fabric ??
          item.fabric_name ??
          item.variant?.fabric ??
          item.variant?.fabric_name ??
          null;

        const itemPrice = Number(
          item.price ??
          item.unitPrice ??
          item.unit_price ??
          product.price
        );

        const hasVariantDetails =
          itemVariantId != null ||
          size != null ||
          color != null ||
          fabric != null;

        return [
          {
            key: lineKey(
              product.id,
              itemDesignId,
              itemVariantId
            ),
            serverId: item.cart_item_id ?? item.id,
            product,
            design,
            variant: hasVariantDetails
              ? {
                  id: itemVariantId,
                  size,
                  color,
                  fabric,
                }
              : null,
            price: Number.isFinite(itemPrice)
              ? itemPrice
              : product.price,
            qty: Number(item.qty ?? item.quantity ?? 1),
          },
        ];
      });
    }

    // Guest customer cart.
    else if (!isLoggedIn) {
      lines = state.cart.flatMap((item) => {
        const product = getProductById(item.id);

        if (!product) return [];

        const design = item.designId
          ? product.designs.find(
              (designItem) =>
                String(designItem.id) === String(item.designId)
            ) || null
          : null;

        if (item.designId && !design) return [];
        if (product.designs.length && !design) return [];

        const hasVariantDetails =
          item.variantId != null ||
          item.size != null ||
          item.color != null ||
          item.fabric != null;

        return [
          {
            key: item.key,
            serverId: null,
            product,
            design,
            variant: hasVariantDetails
              ? {
                  id: item.variantId,
                  size: item.size ?? null,
                  color: item.color ?? null,
                  fabric: item.fabric ?? null,
                }
              : null,
            price: product.price,
            qty: item.qty,
          },
        ];
      });
    }

    const wishlistProducts = state.wishlist
      .map(getProductById)
      .filter(Boolean);

    const qtyOf = (id, designId = null, variantId) => {
      if (variantId !== undefined) {
        return (
          lines.find(
            (line) =>
              line.key === lineKey(id, designId, variantId)
          )?.qty ?? 0
        );
      }

      return lines
        .filter(
          (line) =>
            line.product.id === String(id) &&
            (line.design?.id ?? null) === (designId ?? null)
        )
        .reduce((total, line) => total + line.qty, 0);
    };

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

    // Add product with variant attributes.
    const addToCart = async (
      id,
      designId = null,
      variantId = null,
      qty = 1,
      attributes = {}
    ) => {
      const product = getProductById(id);

      if (!product) {
        return {
          ok: false,
          reason: 'not-found',
          message: 'This product is no longer available. Please refresh the page.',
        };
      }

      const wantsDesign = product.designs.length > 0;

      if (
        wantsDesign &&
        !product.designs.some(
          (design) => String(design.id) === String(designId)
        )
      ) {
        return {
          ok: false,
          reason: 'design-required',
        };
      }

      if (apiEnabled() && !getToken()) {
        return {
          ok: false,
          reason: 'login-required',
        };
      }

      const finalDesignId = wantsDesign ? designId : null;

      const size = attributes?.size ?? null;
      const color = attributes?.color ?? null;
      const fabric = attributes?.fabric ?? null;

      if (
        qtyOf(id, finalDesignId, variantId) >=
        CART.maxQtyPerLine
      ) {
        return {
          ok: false,
          reason: 'max-qty',
          message: 'This item is already at the maximum quantity in your cart.',
        };
      }

      // Logged-in customer: save to backend.
      if (apiEnabled() && getToken()) {
        if (!beginMutation()) {
          return {
            ok: false,
            reason: 'busy',
            message: 'Your cart is updating. Please try again.',
          };
        }

        const token = getToken();
        beginBusy();

        try {
          const cart = await serverAddItem({
            productId: id,
            designId: finalDesignId,
            variantId,
            size,
            color,
            fabric,
            qty,
          });

          if (token !== getToken()) {
            return {
              ok: false,
              reason: 'session-changed',
              message: 'Your session changed. Please try again.',
            };
          }

          setServerCart(cart);
          setCartError('');

          return { ok: true };
        } catch (err) {
          if (token !== getToken()) {
            return {
              ok: false,
              reason: 'session-changed',
              message: 'Your session changed. Please try again.',
            };
          }

          const message =
            err.message || 'Could not add this item to your cart.';

          setCartError(message);

          return {
            ok: false,
            reason: 'server-error',
            message,
          };
        } finally {
          finishMutation();
          endBusy();
        }
      }

      // Guest customer: save all variant details locally.
      dispatch({
        type: 'cart/add',
        id: String(id),
        designId: finalDesignId,
        variantId,
        size,
        color,
        fabric,
        qty,
      });

      return { ok: true };
    };

    const setQty = (key, qty) => {
      const line = lines.find((item) => item.key === key);
      if (!line) return;

      if (isLoggedIn && line.serverId != null) {
        if (!beginMutation()) {
          setCartError('Your cart is updating. Please try again.');
          return;
        }

        const token = getToken();
        beginBusy();

        const request =
          qty < 1
            ? serverRemoveItem(line.serverId)
            : serverUpdateItem(line.serverId, qty);

        request
          .then((cart) => {
            if (token === getToken()) {
              setServerCart(cart);
              setCartError('');
            }
          })
          .catch((err) => {
            if (token === getToken()) {
              setCartError(
                err.message || 'Could not update your cart.'
              );
            }
          })
          .finally(() => {
            finishMutation();
            endBusy();
          });

        return;
      }

      dispatch({ type: 'cart/setQty', key, qty });
    };

    const removeFromCart = (key) => {
      const line = lines.find((item) => item.key === key);
      if (!line) return;

      if (isLoggedIn && line.serverId != null) {
        if (!beginMutation()) {
          setCartError('Your cart is updating. Please try again.');
          return;
        }

        const token = getToken();
        beginBusy();

        serverRemoveItem(line.serverId)
          .then((cart) => {
            if (token === getToken()) {
              setServerCart(cart);
              setCartError('');
            }
          })
          .catch((err) => {
            if (token === getToken()) {
              setCartError(
                err.message || 'Could not update your cart.'
              );
            }
          })
          .finally(() => {
            finishMutation();
            endBusy();
          });

        return;
      }

      dispatch({ type: 'cart/remove', key });
    };

    const clearCart = () => {
      if (getToken()) {
        if (!beginMutation()) {
          setCartError('Your cart is updating. Please try again.');
          return;
        }

        const token = getToken();
        beginBusy();

        serverClearCart()
          .then(() => {
            if (token === getToken()) {
              setServerCart({ items: [] });
              setCartError('');
            }
          })
          .catch((error) => {
            if (token === getToken()) {
              setCartError(
                error.message || 'Could not clear your cart.'
              );
            }
          })
          .finally(() => {
            finishMutation();
            endBusy();
          });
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

        if (
          token === getToken() &&
          revision === cartRevision.current
        ) {
          setServerCart(cart);
          setCartError('');
        }
      } catch (error) {
        if (
          token === getToken() &&
          revision === cartRevision.current
        ) {
          setCartError(
            error.message || 'Could not refresh your cart.'
          );
        }
      }
    };

    const toggleWishlist = (id) => {
      const productId = String(id);
      const exists = state.wishlist.includes(productId);

      const nextWishlist = exists
        ? state.wishlist.filter(
            (savedId) => savedId !== productId
          )
        : [...state.wishlist, productId];

      dispatch({
        type: 'wishlist/set',
        wishlist: nextWishlist,
      });

      const wishlistKey = getWishlistStorageKey();

      if (wishlistKey) {
        try {
          localStorage.setItem(
            wishlistKey,
            JSON.stringify(nextWishlist)
          );
        } catch {
          // Ignore storage errors.
        }
      }
    };

    const cartCount = lines.reduce(
      (total, line) => total + line.qty,
      0
    );

    const cartSubtotal = lines.reduce(
      (total, line) => total + line.qty * line.price,
      0
    );
    const serverDiscountPercent = Number(serverCart?.discountPercent) || 0;
    const serverDiscountAmount = Number(serverCart?.discountAmount) || 0;
    const guestOffer = activeOfferForCart(
      storeOffers,
      lines,
      cartSubtotal
    );
    const discountPercent = isLoggedIn
      ? serverDiscountPercent
      : guestOffer.percent;
    const discountBase = isLoggedIn
      ? cartSubtotal
      : guestOffer.base;
    const discountAmount = isLoggedIn
      ? serverDiscountAmount
      : Math.round((discountBase * discountPercent / 100 + Number.EPSILON) * 100) / 100;
    const cartTotal = Math.max(0, cartSubtotal - discountAmount);

    return {
      lines,
      wishlist: wishlistProducts,
      cartCount,
      cartSubtotal,
      cartDiscountPercent: discountPercent,
      cartDiscountAmount: discountAmount,
      cartTotal,
      wishlistCount: wishlistProducts.length,
      maxQty: CART.maxQtyPerLine,
      busy,
      cartError: cartError || offerError,
      isWishlisted: (id) =>
        state.wishlist.includes(String(id)),
      isAtMax: (id, designId = null) =>
        qtyOf(id, designId) >= CART.maxQtyPerLine,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      refreshCart,
      toggleWishlist,
    };
  }, [
    state,
    serverCart,
    busy,
    cartError,
    storeOffers,
    offerError,
    isLoggedIn,
    sessionKey,
  ]);

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error(
      'useStore must be used inside <StoreProvider>'
    );
  }

  return context;
}
