import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SafeImage from '../components/SafeImage';
import UpiPayment from '../components/UpiPayment';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getOrder } from '../services/orders';
import { formatPrice } from '../utils/format';
import './CartPage.css';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useDocumentTitle(order ? 'Order placed' : 'Order details');
  useEffect(() => {
    let active = true;
    getOrder(id).then((data) => { if (active) setOrder(data); })
      .catch((err) => { if (active) setError(err.message || 'Could not load this order.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  if (loading) return <div className="container"><div className="empty"><p>Loading order…</p></div></div>;
  if (error || !order) return <div className="container"><div className="empty"><p role="alert">{error || 'Order not found.'}</p><Link to="/orders" className="btn">View my orders</Link></div></div>;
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
          {order.paymentMethod === 'UPI' && order.paymentStatus === 'pending' && (
            <UpiPayment order={order} onSubmitted={(value) => setOrder((old) => ({ ...old, utrId: value, payment_verification_status: 'pending' }))} />
          )}
        </div>
        <Link to="/orders" className="btn">View my orders</Link>
        <Link to="/shop" className="btn btn--ghost">Continue shopping</Link>
      </section>
    </div>
  );
}
