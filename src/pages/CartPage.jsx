import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QuantityStepper from '../components/QuantityStepper';
import SafeImage from '../components/SafeImage';
import { TrashIcon } from '../components/Icons';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCheckoutStatus } from '../hooks/useCheckoutStatus';
import { getSession } from '../services/auth';
import { getAddresses } from '../services/address';
import { getShippingQuote } from '../services/orders';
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
  const [shippingEstimate, setShippingEstimate] = useState(null);
  const [shippingError, setShippingError] = useState('');
  const [shippingLoading, setShippingLoading] = useState(false);
  useDocumentTitle('Your cart');

  useEffect(() => {
    let active = true;
    setShippingEstimate(null);
    setShippingError('');

    if (!checkout.available || !getSession()) {
      setShippingLoading(false);
      return () => { active = false; };
    }

    setShippingLoading(true);
    const loadEstimate = async () => {
      try {
        const addresses = await getAddresses();
        const address = addresses.find((item) => item.isDefault) || addresses[0];
        if (
          !address?.state?.trim()
          || !address?.city?.trim()
          || !/^\d{6}$/.test(String(address?.pincode || ''))
        ) return;

        const quote = await getShippingQuote({
          state: address.state,
          city: address.city,
          pincode: address.pincode,
        });
        if (active) setShippingEstimate(Number(quote.shipping_amount));
      } catch (err) {
        if (active) setShippingError(err instanceof Error ? err.message : 'Could not calculate shipping.');
      } finally {
        if (active) setShippingLoading(false);
      }
    };
    void loadEstimate();

    return () => { active = false; };
  }, [checkout.available, lines.length]);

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
            <p className="summary-row"><span>Shipping</span><strong>{shippingLoading ? 'Calculating…' : shippingEstimate === null ? 'At checkout' : formatPrice(shippingEstimate)}</strong></p>
            {shippingError && <p className="muted" role="status">{shippingError}</p>}
            <p className="summary-row summary-total">
              <span>{shippingEstimate === null ? 'Products total' : 'Estimated total'}</span>
              <strong>{formatPrice(cartTotal + (shippingEstimate ?? 0))}</strong>
            </p>
            {shippingEstimate !== null && <p className="muted">Estimate for your saved address; shipping is revalidated at checkout.</p>}
            {shippingEstimate === null && <p className="muted">Shipping is calculated after you select your delivery address at checkout.</p>}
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