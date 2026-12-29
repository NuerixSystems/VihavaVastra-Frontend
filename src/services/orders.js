import { api } from './api';

const unwrap = (value) => value?.order ?? value?.data?.order ?? value?.data ?? value;

const normalizeItem = (item = {}) => ({
  ...item,
  id: item.order_item_id ?? item.id,
  productId: String(item.product_id ?? item.productId ?? item.product?.id ?? ''),
  name: item.product_name ?? item.name ?? item.product?.name ?? 'Product',
  image: item.image_url ?? item.image ?? item.product?.image_url ?? '',
  qty: Number(item.quantity ?? item.qty ?? 0),
  price: Number(item.unit_price ?? item.price ?? 0),
  design: item.design_name ?? item.design ?? null,
});

const normalizeOrder = (raw = {}) => {
  const order = unwrap(raw) || {};
  const shipping = order.shipping_snapshot ?? order.shipping_address ?? order.customer ?? {};
  let customer = shipping;
  if (typeof shipping === 'string') {
    try { customer = JSON.parse(shipping); } catch { customer = {}; }
  }
  return {
    ...order,
    id: String(order.order_id ?? order.id ?? ''),
    number: order.order_number ?? order.number ?? order.order_id ?? order.id,
    createdAt: order.created_at ?? order.createdAt ?? order.order_date ?? null,
    total: Number(order.total_amount ?? order.total ?? 0),
    status: order.status ?? 'Placed',
    paymentStatus: order.payment_status ?? order.paymentStatus ?? 'Pending',
    items: (order.items ?? order.order_items ?? []).map(normalizeItem),
    customer,
    adminNotes: order.admin_notes ?? order.adminNotes ?? '',
    utrId: order.utr_number ?? order.utr_id ?? order.utrId ?? '',
    paymentMethod: order.payment_method ?? order.paymentMethod ?? 'UPI',
  };
};

export const getCheckoutStatus = () => api('/checkout-status');

export const getShippingQuote = (address) => api('/shipping/quote', {
  method: 'POST',
  body: { state: address.state, area: address.city, pincode: address.pincode },
});

export async function placeOrderRemote({ addressId, email, requestId, notes = '', paymentMethod }) {
  const response = await api('/orders', {
    method: 'POST',
    body: {
      address_id: Number(addressId),
      email,
      request_id: requestId,
      notes,
      payment_method: paymentMethod,
    },
  });
  const order = normalizeOrder(response);
  if (!order.id || order.id === 'undefined') {
    throw new Error('Order was submitted, but the server did not return an order ID. Check My Orders before placing it again.');
  }
  return { ...order, payment: response?.order?.payment ?? null };
}

export async function createRazorpayPayment(orderNumber) {
  return api(`/orders/${encodeURIComponent(orderNumber)}/payments/razorpay/create`, {
    method: 'POST',
  });
}

export async function verifyRazorpayPayment(orderNumber, payment) {
  return api(`/orders/${encodeURIComponent(orderNumber)}/payments/razorpay/verify`, {
    method: 'POST',
    body: {
      razorpay_order_id: payment.razorpay_order_id,
      razorpay_payment_id: payment.razorpay_payment_id,
      razorpay_signature: payment.razorpay_signature,
    },
  });
}

export async function fetchMyOrders() {
  const response = await api('/orders');
  const rows = Array.isArray(response) ? response
    : response?.orders ?? response?.data?.orders ?? response?.items ?? [];
  return (Array.isArray(rows) ? rows : []).map(normalizeOrder).filter((order) => order.id && order.id !== 'undefined');
}

export async function getOrder(id) {
  const response = await api(`/orders/${encodeURIComponent(id)}`);
  const order = response?.order ?? response?.data?.order ?? null;
  return order ? { ...normalizeOrder(order), payments: response?.payments ?? response?.data?.payments ?? [] } : null;
}

export const submitOrderUtr = (orderId, utrNumber, screenshot) => {
  const body = new FormData();
  body.append('utr_number', utrNumber);
  body.append('screenshot', screenshot);
  return api(`/orders/${encodeURIComponent(orderId)}/payments/evidence`, {
    method: 'POST',
    body,
  });
};
