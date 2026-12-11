import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Box, CalendarDays, ChevronRight, CircleHelp, Clock3, CreditCard, Package, RefreshCw, ShoppingBag } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getSession } from '../services/auth';
import { fetchMyOrders } from '../services/orders';
import { useUI } from '../context/UIContext';
import { formatPrice } from '../utils/format';
import './OrdersPage.css';

const STATUS_LABEL = {
  pending: 'Awaiting confirmation',
  placed: 'Order placed',
  confirmed: 'Confirmed',
  backorder: 'Awaiting stock',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  failed: 'Payment issue',
};

const statusKey = (value) => String(value || 'placed').toLowerCase().replaceAll(' ', '_');
const formatDate = (value) => {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};
const formatStatus = (value) => STATUS_LABEL[statusKey(value)] || String(value || 'Order placed');

const FILTERS = [
  { key: 'all', label: 'All orders' },
  { key: 'active', label: 'In progress' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const isActive = (status) => !['delivered', 'cancelled', 'failed'].includes(statusKey(status));

export default function OrdersPage() {
  useDocumentTitle('My Orders');
  const navigate = useNavigate();
  const { open } = useUI();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const data = await fetchMyOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message || 'Could not load your orders.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!getSession()) {
      setLoading(false);
      return;
    }
    loadOrders();
  }, []);

  const counts = useMemo(() => ({
    all: orders.length,
    active: orders.filter((order) => isActive(order.status)).length,
    delivered: orders.filter((order) => statusKey(order.status) === 'delivered').length,
    cancelled: orders.filter((order) => ['cancelled', 'failed'].includes(statusKey(order.status))).length,
  }), [orders]);

  const visibleOrders = useMemo(() => {
    if (filter === 'active') return orders.filter((order) => isActive(order.status));
    if (filter === 'delivered') return orders.filter((order) => statusKey(order.status) === 'delivered');
    if (filter === 'cancelled') return orders.filter((order) => ['cancelled', 'failed'].includes(statusKey(order.status)));
    return orders;
  }, [orders, filter]);

  if (!getSession()) {
    return (
      <div className="container orders-page">
        <div className="orders-empty">
          <span className="orders-empty-icon"><Package size={28} /></span>
          <h1>Sign in to view your orders</h1>
          <p>Your purchases and delivery updates will appear here.</p>
          <button className="btn" type="button" onClick={() => open('login')}>Sign in</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container orders-page">
      <header className="orders-header">
        <div>
          <p className="orders-eyebrow">YOUR ACCOUNT</p>
          <h1 className="orders-title">My Orders</h1>
          <p className="orders-subtitle">Track your purchases and check their latest status.</p>
        </div>
        <button className="orders-refresh" type="button" onClick={() => loadOrders(true)} disabled={refreshing || loading}>
          <RefreshCw size={16} className={refreshing ? 'is-spinning' : ''} />
          <span>{refreshing ? 'Refreshing' : 'Refresh'}</span>
        </button>
      </header>

      {!loading && !error && orders.length > 0 && (
        <div className="orders-overview">
          <div className="orders-overview-card orders-overview-card--total">
            <span className="orders-overview-icon"><ShoppingBag size={19} /></span>
            <div><strong>{counts.all}</strong><span>Total orders</span></div>
          </div>
          <div className="orders-overview-card">
            <span className="orders-overview-icon"><Clock3 size={19} /></span>
            <div><strong>{counts.active}</strong><span>In progress</span></div>
          </div>
          <div className="orders-overview-card">
            <span className="orders-overview-icon"><Box size={19} /></span>
            <div><strong>{counts.delivered}</strong><span>Delivered</span></div>
          </div>
        </div>
      )}

      <div className="orders-toolbar">
        <div className="orders-filter-list" role="tablist" aria-label="Filter orders">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={filter === item.key}
              className={`orders-filter ${filter === item.key ? 'is-active' : ''}`}
              onClick={() => setFilter(item.key)}
            >
              {item.label}<span>{counts[item.key]}</span>
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="orders-loading"><span className="orders-spinner" />Loading your orders…</div>
      )}

      {!loading && error && (
        <div className="orders-message orders-message--error">
          <CircleHelp size={22} />
          <div><strong>We couldn't load your orders</strong><p>{error}</p></div>
          <button type="button" className="btn btn--ghost" onClick={() => loadOrders()}>Try again</button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="orders-empty">
          <span className="orders-empty-icon"><ShoppingBag size={30} /></span>
          <h2>Your first order is waiting</h2>
          <p>Once you place an order, its items, payment status and delivery progress will be shown here.</p>
          <Link to="/shop" className="btn">Explore the collection</Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && visibleOrders.length === 0 && (
        <div className="orders-empty orders-empty--compact">
          <h2>No {filter === 'active' ? 'in-progress' : filter} orders</h2>
          <p>Try another filter to see your order history.</p>
          <button type="button" className="btn btn--ghost" onClick={() => setFilter('all')}>Show all orders</button>
        </div>
      )}

      {!loading && !error && visibleOrders.length > 0 && (
        <div className="orders-list">
          {visibleOrders.map((order) => {
            const status = statusKey(order.status);
            const paymentStatus = statusKey(order.paymentStatus);
            const items = order.items || [];
            const firstItems = items.slice(0, 3);
            const extraItems = Math.max(0, items.length - firstItems.length);
            return (
              <article className="orders-card" key={order.id}>
                <div className="orders-card-top">
                  <div className="orders-number-block">
                    <span className="orders-label">ORDER NUMBER</span>
                    <Link to={`/order/${order.id}`} className="orders-number">#{order.number || order.id}</Link>
                    <span className="orders-date"><CalendarDays size={14} />{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="orders-status-group">
                    <span className={`orders-status orders-status--${status}`}>{formatStatus(order.status)}</span>
                    <span className={`orders-payment-status orders-payment-status--${paymentStatus}`}>
                      <CreditCard size={13} />Payment: {formatStatus(order.paymentStatus || 'Pending')}
                    </span>
                  </div>
                </div>

                <div className="orders-card-items">
                  {firstItems.map((item, index) => (
                    <div className="orders-item" key={item.id || `${order.id}-${index}`}>
                      <SafeImage src={item.image} alt={item.name} label={item.name} className="orders-item-image" />
                      <div className="orders-item-info">
                        <strong>{item.name}</strong>
                        {item.design && <small>{item.design}</small>}
                        <small>Qty: {item.qty}</small>
                      </div>
                      <strong className="orders-item-price">{formatPrice(item.price * item.qty)}</strong>
                    </div>
                  ))}
                  {extraItems > 0 && <p className="orders-more-items">+ {extraItems} more {extraItems === 1 ? 'item' : 'items'} in this order</p>}
                </div>

                {order.adminNotes && (
                  <div className="orders-shop-note"><strong>Message from Vihana Vastra</strong><p>{order.adminNotes}</p></div>
                )}

                <div className="orders-card-bottom">
                  <div className="orders-total-block">
                    <span>Order total</span>
                    <strong>{formatPrice(order.total)}</strong>
                    {order.utrId && <small>Payment reference: {order.utrId}</small>}
                  </div>
                  <Link to={`/order/${order.id}`} className="orders-details-link">
                    View order details <ChevronRight size={17} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="orders-help">
        <span><CircleHelp size={18} /></span>
        <p>Need help with an order? <Link to="/contact">Contact our team</Link>.</p>
      </div>
    </div>
  );
}
