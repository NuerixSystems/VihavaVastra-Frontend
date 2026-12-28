
/**
 * Vihana Vastra - Meta Pixel Integration
 * Pixel ID: 1057040960801993
 *
 * Base Pixel and PageView are already configured in index.html.
 * Do not initialize the Pixel again here.
 */

const PIXEL_ID = "1057040960801993";
const CURRENCY = "INR";

// Prevent duplicate purchases during the current browser session
const trackedPurchaseOrders = new Set();

// ------------------------------------
// 1. CHECK META PIXEL
// ------------------------------------

const isPixelReady = () => {
  return (
    typeof window !== "undefined" &&
    typeof window.fbq === "function"
  );
};

export const isMetaPixelReady = () => {
  return isPixelReady();
};

// ------------------------------------
// 2. GENERIC EVENT TRACKER
// ------------------------------------

export const trackMetaEvent = (eventName, parameters = {}) => {
  if (!isPixelReady()) {
    console.warn("Meta Pixel not ready:", PIXEL_ID, eventName);
    return false;
  }

  try {
    window.fbq("track", eventName, parameters);

    console.log(
      `[Meta Pixel] ${eventName}`,
      parameters
    );

    return true;
  } catch (error) {
    console.error("Meta Pixel tracking error:", error);
    return false;
  }
};

// ------------------------------------
// 3. VIEW CONTENT
// ------------------------------------

export const trackViewContent = (product) => {
  if (!product) return false;

  const productId =
    product.id ||
    product.productId ||
    product.product_id;

  if (!productId) {
    console.warn("ViewContent skipped: Product ID missing");
    return false;
  }

  return trackMetaEvent("ViewContent", {
    content_ids: [String(productId)],
    content_type: "product",
    content_name: product.name || product.title || "",
    value: Number(product.price) || 0,
    currency: CURRENCY,
  });
};

// ------------------------------------
// 4. ADD TO CART
// ------------------------------------

export const trackAddToCart = (product, quantity = 1) => {
  if (!product) return false;

  const productId =
    product.id ||
    product.productId ||
    product.product_id;

  if (!productId) {
    console.warn("AddToCart skipped: Product ID missing");
    return false;
  }

  const price = Number(product.price) || 0;
  const qty = Math.max(1, Number(quantity) || 1);

  return trackMetaEvent("AddToCart", {
    content_ids: [String(productId)],
    content_type: "product",
    content_name: product.name || product.title || "",
    contents: [
      {
        id: String(productId),
        quantity: qty,
      },
    ],
    value: price * qty,
    currency: CURRENCY,
  });
};

// ------------------------------------
// 5. INITIATE CHECKOUT
// ------------------------------------

export const trackInitiateCheckout = (cartItems = []) => {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return false;
  }

  const contents = cartItems.map((item) => ({
    id: String(
      item.productId ||
      item.product_id ||
      item.id
    ),
    quantity: Math.max(
      1,
      Number(item.qty || item.quantity || 1)
    ),
  }));

  const totalValue = cartItems.reduce((total, item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.qty || item.quantity || 1);

    return total + price * qty;
  }, 0);

  return trackMetaEvent("InitiateCheckout", {
    content_ids: contents.map((item) => item.id),
    contents,
    content_type: "product",
    num_items: contents.reduce(
      (total, item) => total + item.quantity,
      0
    ),
    value: totalValue,
    currency: CURRENCY,
  });
};

// ------------------------------------
// 6. PURCHASE
// ------------------------------------

export const trackPurchase = (order) => {
  if (!order) return false;

  const orderItems =
    order.items ||
    order.orderItems ||
    order.order_items ||
    [];

  const contents = orderItems.map((item) => ({
    id: String(
      item.productId ||
      item.product_id ||
      item.id
    ),
    quantity: Math.max(
      1,
      Number(item.qty || item.quantity || 1)
    ),
  }));

  const orderValue = Number(
    order.totalAmount ??
    order.total_amount ??
    order.total ??
    order.amount ??
    0
  );

  if (!Number.isFinite(orderValue) || orderValue <= 0) {
    console.warn("Purchase skipped: Invalid order value");
    return false;
  }

  return trackMetaEvent("Purchase", {
    content_ids: contents.map((item) => item.id),
    contents,
    content_type: "product",
    num_items: contents.reduce(
      (total, item) => total + item.quantity,
      0
    ),
    value: orderValue,
    currency: CURRENCY,
  });
};

// ------------------------------------
// 7. PURCHASE ONCE
// ------------------------------------

export const trackMetaPurchaseOnce = (order) => {
  if (!order) return false;

  const orderId =
    order.id ||
    order.orderId ||
    order.order_id;

  if (!orderId) {
    console.warn("Purchase skipped: Order ID missing");
    return false;
  }

  const uniqueOrderId = String(orderId);

  if (trackedPurchaseOrders.has(uniqueOrderId)) {
    console.warn(
      "Duplicate Purchase prevented:",
      uniqueOrderId
    );
    return false;
  }

  const success = trackPurchase(order);

  if (success) {
    trackedPurchaseOrders.add(uniqueOrderId);
  }

  return success;
};
