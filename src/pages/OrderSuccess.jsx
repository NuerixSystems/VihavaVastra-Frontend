import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import SafeImage from '../components/SafeImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getOrder, submitOrderUtr } from '../services/orders';
import { formatPrice } from '../utils/format';
import NotFound from './NotFound';
import './CartPage.css';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [utr, setUtr] = useState('');
  const [utrMessage, setUtrMessage] = useState('');
  const [utrBusy, setUtrBusy] = useState(false);
  useDocumentTitle(order ? 'Order placed' : 'Order details');
  useEffect(() => {
    let active = true;
    getOrder(id).then((data) => { if (active) setOrder(data); })
      .catch(() => { if (active) setOrder(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  if (loading) return <div className="container"><div className="empty"><p>Loading order…</p></div></div>;
  if (!order) return <NotFound message="We could not find this order." />;
  const payment = location.state?.payment;
  const sendUtr = async (event) => {
    event.preventDefault();
    if (!/^[a-z0-9]{6,100}$/i.test(utr.trim())) { setUtrMessage('Enter a valid UTR with 6–100 letters or numbers.'); return; }
    setUtrBusy(true); setUtrMessage('');
    try {
      await submitOrderUtr(order.id, utr.trim());
      setUtrMessage('UTR submitted. Your payment is awaiting verification.');
      setUtr('');
    } catch (error) { setUtrMessage(error.message || 'Could not submit UTR.'); }
    finally { setUtrBusy(false); }
  };
  return (
    <div className="container">
      <section className="section order-done">
        <div className="order-check" aria-hidden="true">✓</div>
        <h1 className="section-title">Order created</h1>
        <p className="muted">Your order number is <strong className="order-id">{order.number || order.id}</strong>.</p>
        <p>Order status: <strong>{order.status}</strong> · Payment status: <strong>{order.paymentStatus}</strong></p>
        <div className="order-card">
          <ul className="checkout-items">
            {(order.items || []).map((item) => (
              <li key={item.id || item.productId}>
                <SafeImage src={item.image} alt="" label={item.name} />
                <span className="checkout-item-name">{item.name}<small> × {item.qty}</small></span>
                <strong>{formatPrice(item.price * item.qty)}</strong>
              </li>
            ))}
          </ul>
          <p className="summary-row summary-total"><span>Total</span><strong>{formatPrice(order.total)}</strong></p>
          <div className="form-hint">
            {payment?.upi_enabled
              ? `UPI payment is available. Pay ${formatPrice(payment.amount)} to ${payment.upi_id || payment.payee_name}.`
              : 'Your order has been recorded. Vihana UPI payment is not configured yet, so payment/UTR submission is currently unavailable. Please contact the store after its payment details are configured.'}
          </div>
          {payment?.upi_enabled && (
            <form className="checkout-form" onSubmit={sendUtr}>
              {payment.qr_image_url && <img src={payment.qr_image_url} alt="Vihana Vastra UPI QR code" style={{ maxWidth: 220 }} />}
              <label className="field">UPI transaction reference (6–100 letters or numbers)
                <input inputMode="text" maxLength={100} value={utr} onChange={(e) => setUtr(e.target.value.replace(/[^a-z0-9]/gi, ''))} required />
              </label>
              {utrMessage && <p className="form-hint" role="status">{utrMessage}</p>}
              <button className="btn" type="submit" disabled={utrBusy}>{utrBusy ? 'Submitting…' : 'Submit UTR'}</button>
            </form>
          )}
        </div>
        <Link to="/orders" className="btn">View my orders</Link>
        <Link to="/shop" className="btn btn--ghost">Continue shopping</Link>
      </section>
    </div>
  );
}
