import { Link, useNavigate } from 'react-router-dom';
import QuantityStepper from '../components/QuantityStepper';
import SafeImage from '../components/SafeImage';
import { TrashIcon } from '../components/Icons';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCheckoutStatus } from '../hooks/useCheckoutStatus';
import { formatPrice } from '../utils/format';
import './CartPage.css';

export default function CartPage() {
  const {
    lines,
    cartSubtotal,
    cartDiscountPercent,
    cartDiscountAmount,
    cartTotal,
    cartCount,
    maxQty,
    setQty,
    removeFromCart,
    cartError,
  } = useStore();
  const navigate = useNavigate();
  const checkout = useCheckoutStatus();
  useDocumentTitle('Your cart');

  if (!lines.length) {
    return (
      <div className="container">
        <div className="empty">
          {cartError && <p role="alert">{cartError}</p>}
          <h1 style={{ fontSize: '2rem' }}>Your cart is empty</h1>
          <p>Pick a category and add something you love.</p>
          <p className="empty-actions">
            <Link to="/shop" className="btn">Browse the shop</Link>
            <Link to="/wishlist" className="btn btn--ghost">View wishlist</Link>
          </p>
        </div>
      </div>
    );
  }

  // Place Enquiry is deliberately separate from checkout and opens the product-enquiry form.
  const handlePlaceEnquiry = () => {
    const first = lines[0];
    const q = new URLSearchParams({ enquiry: first.product.slug, qty: String(first.qty) });
    if (first.design?.id) q.set('design', first.design.id);
    navigate(`/contact?${q.toString()}`);
  };

  return (
    <div className="container">
      <section className="section">
        {cartError && <p role="alert">{cartError}</p>}
        <div className="section-head"><h1 className="section-title">Your cart <span className="muted">({cartCount})</span></h1></div>
        <div className="cart-layout">
          <ul className="cart-page-lines">
            {lines.map(({ key, product, design, qty }) => {
              const label = design ? `${product.name} (${design.label})` : product.name;
              return (
                <li key={key} className="cart-page-line">
                  <Link to={`/product/${product.slug}`} className="cart-page-thumb" aria-label={`View ${product.name}`}>
                    <SafeImage src={product.image} alt="" label={product.name} />
                  </Link>
                  <div className="cart-page-info">
                    <Link to={`/product/${product.slug}`} className="cart-page-name">{product.name}</Link>
                    {design && <p className="muted">Design: {design.label}</p>}
                    <p className="muted">{formatPrice(product.price)} each</p>
                    <QuantityStepper name={label} qty={qty} max={maxQty} onChange={(n) => setQty(key, n)} />
                  </div>
                  <div className="cart-page-side">
                    <strong>{formatPrice(product.price * qty)}</strong>
                    <button type="button" className="link-btn" onClick={() => removeFromCart(key)} aria-label={`Remove ${label}`}>
                      <TrashIcon size={18} /> Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="summary" aria-label="Order summary">
            <h2>Order summary</h2>
            <p className="summary-row"><span>Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'})</span><strong>{formatPrice(cartSubtotal)}</strong></p>
            {cartDiscountAmount > 0 && (
              <p className="summary-row"><span>Offer discount ({cartDiscountPercent}%)</span><strong>-{formatPrice(cartDiscountAmount)}</strong></p>
            )}
            <p className="summary-row summary-total"><span>Total</span><strong>{formatPrice(cartTotal)}</strong></p>
            {checkout.available
              ? <Link to="/checkout" className="btn">Proceed to checkout</Link>
              : <button type="button" className="btn">{checkout.loading ? 'Checking checkout…' : 'Checkout unavailable'}</button>}
            {!checkout.available && <p className="muted">{checkout.error || 'Ordering and payment are not available yet.'}</p>}
            <button type="button" className="btn btn--ghost" onClick={handlePlaceEnquiry}>
              Enquire about this item
            </button>
            <Link to="/shop" className="text-link summary-continue">Continue shopping</Link>
          </aside>
        </div>
      </section>
    </div>
  );
}