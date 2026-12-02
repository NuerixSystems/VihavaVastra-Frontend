import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, PackageCheck, QrCode, ShieldCheck } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getAddresses, createAddress } from '../services/address';
import { getSession } from '../services/auth';
import { placeOrderRemote, submitOrderUtr } from '../services/orders';
import { UPI } from '../config';
import { formatPrice } from '../utils/format';
import './CartPage.css';
import './Checkout.css';

const emptyAddress = {
  name: '', phone: '', addressLine: '', addressLine2: '',
  city: '', state: '', pincode: '', country: 'India', isDefault: true,
};

const getPayment = (order) => order?.payment ?? order?.payments?.[0] ?? {};
const makeUpiUri = ({ upiId, payee, amount, orderNumber }) => {
  if (!upiId) return '';
  const params = new URLSearchParams({
    pa: upiId, pn: payee || 'Vihana Vastra',
    am: Number(amount || 0).toFixed(2), cu: 'INR',
    tn: `Vihana order ${orderNumber || ''}`.trim(),
  });
  return `upi://pay?${params.toString()}`;
};

export default function Checkout() {
  const { lines, cartTotal, clearCart } = useStore();
  const { open } = useUI();
  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(emptyAddress);
  const [addingAddress, setAddingAddress] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [utr, setUtr] = useState('');
  const [utrBusy, setUtrBusy] = useState(false);
  const [utrMessage, setUtrMessage] = useState('');
  useDocumentTitle(createdOrder ? 'Complete payment' : 'Checkout');

  useEffect(() => {
    if (!getSession()) { setLoading(false); open('login'); return; }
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
  }, [open]);

  const change = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  const payment = getPayment(createdOrder);
  const upiId = payment.upi_id || payment.upiId || UPI.id;
  const payee = payment.payee_name || payment.payee || UPI.payee;
  const amount = payment.amount ?? createdOrder?.total ?? cartTotal;
  const qrImage = payment.qr_image_url || payment.qrImage || UPI.qrImage;
  const upiUri = useMemo(() => makeUpiUri({
    upiId, payee, amount, orderNumber: createdOrder?.number || createdOrder?.id,
  }), [upiId, payee, amount, createdOrder]);

  const submit = async (event) => {
    event.preventDefault();
    if (submitting || createdOrder) return;
    setError('');
    if (!getSession()) { open('login'); setError('Please log in before placing your order.'); return; }
    if (!lines.length) return;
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
      const order = await placeOrderRemote({ addressId, notes: notes.trim() });
      if (!order?.id || order.id === 'undefined') throw new Error('The order API did not return an order ID. Please check your orders before retrying to avoid a duplicate.');
      setCreatedOrder(order);
      clearCart();
    } catch (err) {
      setError(err.message || 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const submitUtr = async (event) => {
    event.preventDefault();
    const value = utr.trim();
    if (!/^[a-z0-9]{6,100}$/i.test(value)) {
      setUtrMessage('Enter a valid UTR / transaction reference (6–100 letters or numbers).');
      return;
    }
    setUtrBusy(true);
    setUtrMessage('');
    try {
      await submitOrderUtr(createdOrder.id, value);
      setUtrMessage('Payment reference submitted. The store team will verify your payment.');
      setUtr('');
    } catch (err) {
      setUtrMessage(err.message || 'Could not submit the payment reference.');
    } finally {
      setUtrBusy(false);
    }
  };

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
        </div>
        <div className="checkout-payment-layout">
          <section className="checkout-panel checkout-payment-panel">
            <div className="checkout-panel-heading"><span className="checkout-step">1</span><div><h2>Complete your payment</h2><p>Scan the QR code using any UPI app</p></div></div>
            {qrImage ? (
              <img className="checkout-qr-image" src={qrImage} alt="Vihana Vastra UPI payment QR code" />
            ) : upiUri ? (
              <img className="checkout-qr-image" src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&data=${encodeURIComponent(upiUri)}`} alt="UPI payment QR code" />
            ) : (
              <div className="checkout-qr-placeholder"><QrCode size={42} /><strong>Payment QR not configured</strong><span>Ask the store to configure its UPI ID or upload its QR image.</span></div>
            )}
            <div className="checkout-payment-amount"><span>Amount to pay</span><strong>{formatPrice(amount)}</strong></div>
            {upiId && <p className="checkout-upi-id">UPI ID: <strong>{upiId}</strong></p>}
            {upiUri && <a className="btn checkout-pay-link" href={upiUri}>Pay with UPI app</a>}
            <form className="checkout-utr-form" onSubmit={submitUtr}>
              <label className="field">UPI transaction reference / UTR
                <input value={utr} onChange={(e) => setUtr(e.target.value.replace(/[^a-z0-9]/gi, '').slice(0, 100))} placeholder="Enter UTR after payment" required />
              </label>
              {utrMessage && <p className="checkout-status-message" role="status">{utrMessage}</p>}
              <button className="btn" type="submit" disabled={utrBusy}>{utrBusy ? 'Submitting…' : 'Submit payment reference'}</button>
            </form>
            <p className="checkout-secure-note"><ShieldCheck size={16} /> Payment will be verified by the store team.</p>
          </section>
          <aside className="checkout-panel checkout-order-panel">
            <div className="checkout-panel-heading"><span className="checkout-step"><PackageCheck size={17} /></span><div><h2>Order summary</h2><p>Order #{createdOrder.number || createdOrder.id}</p></div></div>
            <p className="checkout-summary-total"><span>Order total</span><strong>{formatPrice(createdOrder.total ?? amount)}</strong></p>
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
            <textarea className="checkout-notes" rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} placeholder="Add landmark or delivery instructions…" />
          </section>
          <section className="checkout-panel checkout-payment-info">
            <div className="checkout-panel-heading"><span className="checkout-step"><QrCode size={17} /></span><div><h2>UPI payment</h2><p>After placing your order, the payment QR and UTR form will appear here.</p></div></div>
            <p className="checkout-muted">You can scan the QR using GPay, PhonePe, Paytm or any UPI app. Your order is created first so the exact order amount can be attached to the payment.</p>
          </section>
        </div>
        <aside className="checkout-panel checkout-summary-panel">
          <div className="checkout-panel-heading"><span className="checkout-step"><PackageCheck size={17} /></span><div><h2>Your order</h2><p>{lines.reduce((sum, line) => sum + line.qty, 0)} items</p></div></div>
          <ul className="checkout-product-list">
            {lines.map((line) => <li key={line.key}><SafeImage src={line.product.image} alt={line.product.name} label={line.product.name} /><div><strong>{line.product.name}</strong>{line.design && <small>Design: {line.design.label}</small>}<small>Qty: {line.qty}</small></div><b>{formatPrice(line.product.price * line.qty)}</b></li>)}
          </ul>
          <div className="checkout-summary-total"><span>Total payable</span><strong>{formatPrice(cartTotal)}</strong></div>
          {error && <p className="checkout-error" role="alert">{error}</p>}
          <button className="btn checkout-place-order" type="submit" disabled={submitting}>{submitting ? 'Creating your order…' : 'Place order & continue to payment'}</button>
          <p className="checkout-secure-note"><ShieldCheck size={16} /> Your order details are securely submitted to Vihana Vastra.</p>
          <Link to="/cart" className="checkout-back-link">← Back to cart</Link>
        </aside>
      </form>
    </div>
  );
}
