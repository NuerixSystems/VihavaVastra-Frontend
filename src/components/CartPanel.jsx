
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { formatPrice } from '../utils/format';
import Panel from './Panel';
import SafeImage from './SafeImage';
import { TrashIcon } from './Icons';
import QuantityStepper from './QuantityStepper';
import { useCheckoutStatus } from '../hooks/useCheckoutStatus';
import './CartPanel.css';

export default function CartPanel() {
  const { panel, close } = useUI();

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

  const handlePlaceEnquiry = () => {
    if (!lines.length) return;

    const first = lines[0];

    const q = new URLSearchParams({
      enquiry: first.product.slug,
      qty: String(first.qty),
    });

    if (first.design?.id) {
      q.set('design', first.design.id);
    }

    close();
    navigate(`/contact?${q.toString()}`);
  };

  return (
    <Panel
      open={panel === 'cart'}
      onClose={close}
      side="right"
      label="Shopping cart"
    >
      <h2 className="cart-title">
        Your cart{cartCount > 0 && <span> ({cartCount})</span>}
      </h2>

      {cartError && <p role="alert">{cartError}</p>}

      {lines.length === 0 ? (
        <div className="empty">
          <h2>Your cart is empty</h2>
          <p>Pick a category and add something you love.</p>

          <Link to="/" className="btn" onClick={close}>
            Browse categories
          </Link>
        </div>
      ) : (
        <>
          <ul className="cart-lines">
            {lines.map(({ key, product, design, variant, price, qty }) => {
              const size = variant?.size;
              const color = variant?.color;
              const fabric = variant?.fabric;

              const label = [
                product.name,
                design?.label,
                size,
                color,
                fabric,
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <li key={key} className="cart-line">
                  <SafeImage
                    src={product.image}
                    alt=""
                    label={product.name}
                    className="cart-thumb"
                  />

                  <div className="cart-line-body">
                    <Link
                      to={`/product/${product.slug}`}
                      className="cart-line-name"
                      onClick={close}
                    >
                      {product.name}
                    </Link>

                    {design?.label && (
                      <p className="cart-line-design">
                        Design: {design.label}
                      </p>
                    )}

                    {size && (
                      <p className="cart-line-design">
                        Size: {size}
                      </p>
                    )}

                    {color && (
                      <p className="cart-line-design">
                        Color: {color}
                      </p>
                    )}

                    {fabric && (
                      <p className="cart-line-design">
                        Fabric: {fabric}
                      </p>
                    )}

                    <p className="cart-line-price">
                      {formatPrice(price)} each
                    </p>

                    <QuantityStepper
                      name={label}
                      qty={qty}
                      max={maxQty}
                      onChange={(n) => setQty(key, n)}
                    />
                  </div>

                  <button
                    type="button"
                    className="cart-remove"
                    aria-label={`Remove ${label}`}
                    onClick={() => removeFromCart(key)}
                  >
                    <TrashIcon size={20} />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="cart-footer">
            <p className="cart-total">
              <span>Subtotal</span>
              <strong>{formatPrice(cartSubtotal)}</strong>
            </p>
            {cartDiscountAmount > 0 && (
              <p className="cart-total">
                <span>Offer ({cartDiscountPercent}%)</span>
                <strong>-{formatPrice(cartDiscountAmount)}</strong>
              </p>
            )}
            <p className="cart-total">
              <span>Total</span>
              <strong>{formatPrice(cartTotal)}</strong>
            </p>

            {checkout.available ? (
              <Link
                to="/checkout"
                className="btn"
                onClick={close}
              >
                Checkout
              </Link>
            ) : (
              <button type="button" className="btn" disabled>
                {checkout.loading
                  ? 'Checking checkout…'
                  : 'Checkout unavailable'}
              </button>
            )}

            {checkout.error && (
              <p role="alert">{checkout.error}</p>
            )}

            <button
              type="button"
              className="btn btn--ghost"
              onClick={handlePlaceEnquiry}
            >
              Enquire about this item
            </button>

            <Link
              to="/cart"
              className="btn btn--ghost"
              onClick={close}
            >
              View cart
            </Link>
          </div>
        </>
      )}
    </Panel>
  );
}
