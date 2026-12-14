
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useStore } from '../context/StoreContext';
import { useAddToCart } from '../hooks/useAddToCart';
import { getCategory } from '../services/catalog';
import { formatPrice } from '../utils/format';
import { BRAND, getProductWhatsAppUrl } from '../config';

import { HeartIcon, WhatsAppIcon } from './Icons';
import SafeImage from './SafeImage';

import './ProductCard.css';

// Resolve product and category image URLs
function resolveProductImage(path) {
  if (!path || typeof path !== 'string') return '';

  const value = path.trim();

  if (/^(data:|blob:)/i.test(value)) {
    return value;
  }

  const mediaBase = 'https://image.nuerix.in';
  const storeFolder = 'images/Vihana';

  try {
    // Handle absolute URLs
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value);

      // Only normalize URLs from our image server
      if (url.hostname === 'image.nuerix.in') {
        let pathname = url.pathname;

        // Remove accidental /image prefix
        pathname = pathname.replace(/^\/image\/images\//, '/images/');

        // Add missing store folder for product paths
        if (pathname.startsWith('/products/')) {
          pathname = `/${storeFolder}${pathname}`;
        }

        // Add store folder for images/products paths
        if (pathname.startsWith('/images/products/')) {
          pathname = pathname.replace(
            '/images/products/',
            `/${storeFolder}/products/`
          );
        }

        url.protocol = 'https:';
        url.pathname = pathname;

        return url.toString();
      }

      // Keep external image URLs unchanged
      return value;
    }

    // Handle relative URLs
    let clean = value.replace(/^\/+/, '');

    clean = clean.replace(/^image\/images\//, 'images/');

    if (clean.startsWith('images/Vihana/')) {
      return `${mediaBase}/${clean}`;
    }

    if (clean.startsWith('images/products/')) {
      clean = clean.replace(
        'images/products/',
        'images/Vihana/products/'
      );
      return `${mediaBase}/${clean}`;
    }

    if (clean.startsWith('products/')) {
      return `${mediaBase}/${storeFolder}/${clean}`;
    }

    if (clean.startsWith('images/')) {
      return `${mediaBase}/${clean}`;
    }

    return `${mediaBase}/${storeFolder}/${clean}`;
  } catch (error) {
    console.warn('Unable to resolve product image URL:', error);
    return '';
  }
}

function getDescriptionPreview(description, maxLength = 120) {
  if (!description || typeof description !== 'string') {
    return '';
  }

  const parser = new DOMParser();
  let decoded = description;

  for (let i = 0; i < 2; i += 1) {
    const parsedText =
      parser.parseFromString(decoded, 'text/html')
        .body.textContent || '';

    if (parsedText === decoded) break;

    decoded = parsedText;
  }

  const plain = (
    parser.parseFromString(decoded, 'text/html')
      .body.textContent || ''
  ).replace(/\s+/g, ' ').trim();

  return plain.length <= maxLength
    ? plain
    : `${plain.slice(0, maxLength).trimEnd()}…`;
}

function stockOf(product) {
  const raw =
    product?.stock_quantity ??
    product?.stockQuantity;

  const quantity = Number(raw ?? 0);

  return Number.isFinite(quantity)
    ? Math.max(0, Math.floor(quantity))
    : 0;
}

export default function ProductCard({
  product,
  compact = false,
  linkImageToProduct = false,
}) {
  const {
    toggleWishlist,
    isWishlisted,
    isAtMax,
  } = useStore();

  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const [cartError, setCartError] = useState('');

  const category = getCategory(product.categorySlug);

  const stock = stockOf(product);
  const outOfStock = stock === 0;
  const lowStock = stock > 0 && stock < 3;

  const wished = isWishlisted(product.id);

  const needsDesign =
    (product.designs || []).length > 0;

  const atMax =
    !needsDesign && isAtMax(product.id);

  const to = `/product/${product.slug}`;

  const descriptionPreview =
    getDescriptionPreview(product.description);

  const BRAND_WHATSAPP_ENABLED = Boolean(BRAND.whatsapp);

  // Resolve product and category image URLs
  const productImage = resolveProductImage(product.image);
  const categoryImage = resolveProductImage(category?.image);

  // Wishlist remains enabled even when the product is out of stock.
  const handleWishlistToggle = () => {
    toggleWishlist(product.id);
  };

  // Add to cart with login validation and cart redirection.
  const handleAddToCart = async () => {
    if (outOfStock || needsDesign || atMax) return;

    setCartError('');

    const result = await addToCart(product.id);

    if (!result.ok && /variant/i.test(result.message || '')) {
      navigate(to);
      return;
    }

    if (!result.ok && result.reason !== 'login-required') {
      setCartError(
        result.message || 'Could not add this item to your cart.'
      );
    }
  };

  return (
    <article
      className={[
        'product-card',
        compact ? 'product-card--compact' : '',
        outOfStock ? 'product-card--out-of-stock' : '',
      ].filter(Boolean).join(' ')}
      data-stock={stock}
    >
      <div className="product-media">

        {linkImageToProduct ? (
          <Link
            to={to}
            className="product-image-link"
            aria-label={`View ${product.name}`}
          >
            <SafeImage
              src={productImage}
              fallbackSrc={categoryImage}
              alt={product.name}
              label={product.name}
              className="product-img"
              loading="lazy"
            />
          </Link>
        ) : (
          <SafeImage
            src={productImage}
            fallbackSrc={categoryImage}
            alt={product.name}
            label={product.name}
            className="product-img"
            loading="lazy"
          />
        )}

        {product.tag && !outOfStock && (
          <span className="product-badge">
            {product.tag}
          </span>
        )}

        {/* Wishlist stays clickable for every stock level */}
        <button
          type="button"
          className={`wish-btn ${wished ? 'is-on' : ''}`}
          aria-pressed={wished}
          aria-label={
            wished
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          onClick={handleWishlistToggle}
        >
          <HeartIcon
            size={20}
            fill={wished ? 'currentColor' : 'none'}
          />
        </button>

      </div>

      <div className="product-info">

        {!compact && category && (
          <p className="product-cat">
            {category.name}
          </p>
        )}

        <h3 className="product-name">
          {outOfStock ? (
            <span
              className="product-link product-link--disabled"
              aria-disabled="true"
            >
              {product.name}
            </span>
          ) : (
            <Link
              to={to}
              className="product-link"
            >
              {product.name}
            </Link>
          )}
        </h3>

        {!compact && descriptionPreview && (
          <p className="product-desc">
            {descriptionPreview}
          </p>
        )}

        <div className="product-foot">

          <p className="product-price">
            {formatPrice(product.price)}

            {product.compareAtPrice && (
              <s>
                {formatPrice(product.compareAtPrice)}
              </s>
            )}
          </p>

          {!compact && lowStock && (
            <span className="stock-badge" role="status">
              Only {stock} left
            </span>
          )}

          <div className="product-card-actions">
            {outOfStock ? (
              <button
                type="button"
                className="btn btn--ghost product-add product-add--out-of-stock"
                disabled
                aria-disabled="true"
              >
                Out of Stock
              </button>
            ) : needsDesign ? (
              <Link to={to} className="btn btn--ghost product-add">
                Choose a design
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn--ghost product-add"
                disabled={atMax}
                onClick={handleAddToCart}
              >
                {atMax ? 'Maximum in cart' : 'Add to cart'}
              </button>
            )}

            {BRAND_WHATSAPP_ENABLED && (
              <a
                href={getProductWhatsAppUrl(product)}
                target="_blank"
                rel="noopener noreferrer"
                className="product-whatsapp-btn"
                aria-label={`Enquire about ${product.name} on WhatsApp`}
                title={`Enquire about ${product.name} on WhatsApp`}
              >
                <WhatsAppIcon size={20} />
              </a>
            )}
          </div>

        </div>

        {cartError && (
          <p className="field-error" role="alert">
            {cartError}
          </p>
        )}

      </div>
    </article>
  );
}
