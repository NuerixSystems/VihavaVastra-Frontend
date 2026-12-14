import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, PackageCheck, QrCode, ShieldCheck } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import UpiPayment from '../components/UpiPayment';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCheckoutStatus } from '../hooks/useCheckoutStatus';
import { useIsLoggedIn } from '../hooks/useIsLoggedIn';
import { getAddresses, createAddress } from '../services/address';
import { getSession } from '../services/auth';
import { getShippingQuote, placeOrderRemote } from '../services/orders';
import { formatPrice } from '../utils/format';
import './CartPage.css';
import './Checkout.css';

const emptyAddress = {
  name: '', phone: '', addressLine: '', addressLine2: '',
  city: '', state: '', pincode: '', country: 'India', isDefault: true,
};

export default function Checkout() {
  const { lines, cartTotal, refreshCart } = useStore();
  const { open } = useUI();
  const checkout = useCheckoutStatus();
  const loggedIn = useIsLoggedIn();
  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(emptyAddress);
  const [addingAddress, setAddingAddress] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [orderNotice, setOrderNotice] = useState('');
  const [shipping, setShipping] = useState(null);
  const [shippingError, setShippingError] = useState('');
  const [shippingLoading, setShippingLoading] = useState(false);
  useDocumentTitle(createdOrder ? 'Complete payment' : 'Checkout');

  const selectedAddress = addingAddress ? form : addresses.find((address) => String(address.id) === selectedId);
  const state = selectedAddress?.state || '';
  const city = selectedAddress?.city || '';
  const pincode = selectedAddress?.pincode || '';
  useEffect(() => {
    let active = true;
    setShipping(null);
    setShippingError('');
    if (!checkout.available || !loggedIn || !state.trim() || !city.trim() || !/^\d{6}$/.test(pincode)) {
      setShippingLoading(false);
      return () => { active = false; };
    }
    setShippingLoading(true);
    const timer = setTimeout(() => {
      getShippingQuote({ state, city, pincode })
        .then((quote) => { if (active) setShipping(quote.shipping_amount); })
        .catch((err) => { if (active) setShippingError(err.message || 'Could not calculate shipping.'); })
        .finally(() => { if (active) setShippingLoading(false); });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [checkout.available, loggedIn, state, city, pincode]);

  useEffect(() => {
    if (!checkout.available) return;
    if (!loggedIn) { setLoading(false); open('login'); return; }
    setLoading(true);
    let active = true;
    getAddresses()
      .then((items) => {
        if (!active) return;
        setAddresses(items);
        const preferred = items.find((item) => item.isDefault) || items[0];
        if (preferred) setSelectedId(String(preferred.id));
        else setAddingAddress(true);
      })
      .catch((err) => setError(err.message || 'Could not load saved addresses.'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, checkout.available, loggedIn]);

  const change = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (submitting || createdOrder) return;
    setError('');
    if (!getSession()) { open('login'); setError('Please log in before placing your order.'); return; }
    if (!lines.length) return;
    if (shipping === null || shippingLoading) { setError('Calculate shipping for your delivery address before ordering.'); return; }
    setSubmitting(true);
    try {
      let addressId = Number(selectedId);
      if (addingAddress || !addressId) {
        const required = ['name', 'phone', 'addressLine', 'city', 'state', 'pincode'];
        const missing = required.find((key) => !String(form[key] || '').trim());
        if (missing) throw new Error('Please complete all required delivery address fields.');
        const saved = await createAddress(form);
        addressId = Number(saved.id);
        if (!Number.isFinite(addressId) || addressId <= 0) throw new Error('Could not identify the saved delivery address. Please refresh and select it.');
        setAddresses((old) => [saved, ...old.filter((a) => String(a.id) !== String(saved.id))]);
        setSelectedId(String(saved.id));
        setAddingAddress(false);
      }
      const requestKey = `vihana:checkout:${getSession().customer.id}`;
      let requestId = sessionStorage.getItem(requestKey);
      if (!requestId) {
        requestId = crypto.randomUUID();
        sessionStorage.setItem(requestKey, requestId);
      }
      const order = await placeOrderRemote({ addressId, requestId, notes: notes.trim() });
      if (!order?.id || order.id === 'undefined') throw new Error('The order API did not return an order ID. Please check your orders before retrying to avoid a duplicate.');
      setCreatedOrder(order);
      try {
        sessionStorage.removeItem(requestKey);
      } catch {
        setOrderNotice('Order created, but checkout could not clear its retry key. Contact the store before placing another order.');
      }
      refreshCart();
    } catch (err) {
      setError(err.message || 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkout.loading) return <div className="container"><div className="empty"><p>Checking checkout availability…</p></div></div>;
  if (!checkout.available) return <div className="container"><div className="empty"><h1>Checkout unavailable</h1><p>{checkout.error || 'Ordering and payment are not available yet.'}</p></div></div>;
  if (loading) return <div className="container"><div className="empty"><p>Loading checkout…</p></div></div>;
  if (!getSession()) return <div className="container"><div className="empty"><h1>Login required</h1><p>Please log in to continue checkout.</p><button className="btn" onClick={() => open('login')}>Login</button></div></div>;

  if (createdOrder) {
    return (
      <div className="container checkout-page">
        <div className="checkout-success-head">
          <span className="checkout-success-icon"><CheckCircle2 size={30} /></span>
          <p className="checkout-eyebrow">ORDER CREATED</p>
          <h1 className="section-title">Thank you for your order</h1>
          <p>Your order <strong>#{createdOrder.number || createdOrder.id}</strong> has been recorded.</p>
          {orderNotice && <p role="alert">{orderNotice}</p>}
        </div>
        <div className="checkout-payment-layout">
          <section className="checkout-panel checkout-payment-panel">
            <div className="checkout-panel-heading"><span className="checkout-step">1</span><div><h2>Complete your payment</h2><p>Scan the QR code using any UPI app</p></div></div>
            {createdOrder.paymentStatus === 'pending'
              ? <UpiPayment order={createdOrder} onSubmitted={(value) => setCreatedOrder((old) => ({ ...old, utrId: value, payment_verification_status: 'pending' }))} />
              : <p>Payment status: {createdOrder.paymentStatus}.</p>}
          </section>
          <aside className="checkout-panel checkout-order-panel">
            <div className="checkout-panel-heading"><span className="checkout-step"><PackageCheck size={17} /></span><div><h2>Order summary</h2><p>Order #{createdOrder.number || createdOrder.id}</p></div></div>
            <p className="checkout-summary-total"><span>Order total</span><strong>{formatPrice(createdOrder.total)}</strong></p>
            <p className="checkout-status-message">Order status: {createdOrder.status || 'Placed'} · Payment: {createdOrder.paymentStatus || 'Pending'}</p>
            <Link to="/orders" className="btn checkout-secondary-action">View my orders</Link>
            <Link to="/shop" className="checkout-back-link">Continue shopping</Link>
          </aside>
        </div>
      </div>
    );
  }

  if (!lines.length) return <div className="container"><div className="empty"><h1>Your cart is empty</h1><p>Add products before checkout.</p><Link to="/shop" className="btn">Browse collection</Link></div></div>;

  return (
    <div className="container checkout-page">
      <div className="checkout-header">
        <p className="checkout-eyebrow">VIHANA VASTRA · SECURE CHECKOUT</p>
        <h1 className="section-title">Checkout</h1>
        <p className="section-sub">A few more steps to bring your chosen pieces home.</p>
        <div className="checkout-progress"><span className="is-active"><CheckCircle2 size={15} /> Cart</span><i /><span className="is-active"><MapPin size={15} /> Delivery</span><i /><span><QrCode size={15} /> Payment</span></div>
      </div>
      <form className="checkout-layout" onSubmit={submit}>
        <div className="checkout-main-column">
          <section className="checkout-panel">
            <div className="checkout-panel-heading"><span className="checkout-step">1</span><div><h2>Delivery address</h2><p>Where should we deliver your order?</p></div></div>
            {addresses.length > 0 && !addingAddress && (
              <div className="checkout-saved-address">
                <label className="field" htmlFor="saved-address">Select a saved address</label>
                <select id="saved-address" value={selectedId} onChange={(e) => setSelectedId(e.target.value)} required>
                  {addresses.map((address) => <option key={address.id} value={address.id}>{address.name} — {address.addressLine}, {address.city}</option>)}
                </select>
                <button type="button" className="checkout-text-button" onClick={() => setAddingAddress(true)}>+ Add a new delivery address</button>
              </div>
            )}
            {addingAddress && (
              <div className="checkout-address-grid">
                {[
                  ['name', 'Full name'], ['phone', 'Phone number'], ['addressLine', 'Address line 1'],
                  ['addressLine2', 'Address line 2 (optional)'], ['city', 'City'], ['state', 'State'], ['pincode', 'PIN code'], ['country', 'Country'],
                ].map(([name, label]) => <label className="field" key={name}>{label}<input name={name} value={form[name]} onChange={change} required={name !== 'addressLine2'} /></label>)}
                <label className="checkout-default-address"><input type="checkbox" checked={form.isDefault} onChange={(e) => setForm((old) => ({ ...old, isDefault: e.target.checked }))} /> Save as default address</label>
                {addresses.length > 0 && <button type="button" className="checkout-text-button" onClick={() => setAddingAddress(false)}>Use a saved address</button>}
              </div>
            )}
          </section>
          <section className="checkout-panel">
            <div className="checkout-panel-heading"><span className="checkout-step">2</span><div><h2>Order notes</h2><p>Any delivery instructions? (Optional)</p></div></div>
            <textarea className="checkout-notes" rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} placeholder="Add landmark or delivery instructions…" />
          </section>
          <section className="checkout-panel checkout-payment-info">
            <div className="checkout-panel-heading"><span className="checkout-step"><QrCode size={17} /></span><div><h2>UPI payment</h2><p>After placing your order, the payment QR and screenshot upload form will appear here.</p></div></div>
            <p className="checkout-muted">You can scan the QR using GPay, PhonePe, Paytm or any UPI app. Your order is created first so the exact order amount can be attached to the payment.</p>
          </section>
        </div>
        <aside className="checkout-panel checkout-summary-panel">
          <div className="checkout-panel-heading"><span className="checkout-step"><PackageCheck size={17} /></span><div><h2>Your order</h2><p>{lines.reduce((sum, line) => sum + line.qty, 0)} items</p></div></div>
          <ul className="checkout-product-list">
            {lines.map((line) => <li key={line.key}><SafeImage src={line.product.image} alt={line.product.name} label={line.product.name} /><div><strong>{line.product.name}</strong>{line.design && <small>Design: {line.design.label}</small>}<small>Qty: {line.qty}</small></div><b>{formatPrice(line.product.price * line.qty)}</b></li>)}
          </ul>
          <p>Subtotal: {formatPrice(cartTotal)}</p>
          <p>Delivery: {shippingLoading ? 'Calculating…' : shipping === null ? 'Enter a valid delivery location' : formatPrice(shipping)}</p>
          {shippingError && <p className="checkout-error" role="alert">{shippingError}</p>}
          <div className="checkout-summary-total"><span>Total payable</span><strong>{shipping === null ? '—' : formatPrice(cartTotal + shipping)}</strong></div>
          {error && <p className="checkout-error" role="alert">{error}</p>}
          <button className="btn checkout-place-order" type="submit" disabled={submitting || shipping === null || shippingLoading}>{submitting ? 'Creating your order…' : 'Place order & continue to payment'}</button>
          <p className="checkout-secure-note"><ShieldCheck size={16} /> Your order details are securely submitted to Vihana Vastra.</p>
          <Link to="/cart" className="checkout-back-link">← Back to cart</Link>
        </aside>
      </form>
    </div>
  );
}
