
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BRAND, NAV_LINKS } from '../config';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { useIsLoggedIn } from '../hooks/useIsLoggedIn';
import { searchSuggestions } from '../services/catalog';
import { formatPrice } from '../utils/format';
import { HeartIcon, MenuIcon, CloseIcon, SearchIcon, UserIcon, CartIcon } from './Icons';
import BackButton from './BackButton';
import SafeImage from './SafeImage';
import './Header.css';

// ---------------------------------------------------------------------------
// Nav link active state
// ---------------------------------------------------------------------------
export function isNavActive(link, { pathname, search, hash }) {
  const [path, query = ''] = link.to.split('#')[0].split('?');

  if (link.key === 'home') return pathname === '/';

  return pathname === path && search.replace('?', '') === query;
}

// ---------------------------------------------------------------------------
// Small helpers used by the header actions
// ---------------------------------------------------------------------------
function Badge({ count }) {
  return count > 0 ? (
    <span className="badge" aria-hidden="true">
      {count > 99 ? '99+' : count}
    </span>
  ) : null;
}

const withCount = (label, count) => (count ? `${label} (${count})` : label);

function IconButton({ label, onClick, count, className = '', children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`icon-btn ${className}`}
      aria-label={withCount(label, count)}
    >
      {children}
      <Badge count={count} />
    </button>
  );
}

function IconLink({ label, to, count, active, className = '', children }) {
  return (
    <Link
      to={to}
      className={`icon-btn ${className}`}
      aria-label={withCount(label, count)}
      aria-current={active ? 'page' : undefined}
    >
      {children}
      <Badge count={count} />
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------
export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const { open, close, panel } = useUI();
  const menuOpen = panel === 'menu';

  const { cartCount, wishlistCount } = useStore();
  const loggedIn = useIsLoggedIn();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 120);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const suggestions = useMemo(
    () => searchSuggestions(debouncedQuery),
    [debouncedQuery]
  );

  const showSuggestions = Boolean(
    searchQuery.trim() &&
    (suggestions.categories.length || suggestions.products.length)
  );

  const handleAccount = () => {
    if (loggedIn) {
      navigate('/account');
    } else {
      open('login');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    } else {
      open('search');
    }
  };

  return (
    <header className="site-header">
      <div className="header-bar container">

        <div className="header-lead">
          <BackButton />
        </div>

        <Link to="/" className="brand" aria-label={`${BRAND.name} — home`}>
          <img
            src="/vihana-vastra-logo.png"
            alt={BRAND.name}
            className="brand-logo"
            width="112"
            height="106"
          />
        </Link>

        <nav className="primary-nav" aria-label="Primary">
          <ul>
            {NAV_LINKS.map((link) => {
              const active = isNavActive(link, location);

              return (
                <li key={link.key}>
                  <Link
                    to={link.to}
                    className={active ? 'is-active' : ''}
                    aria-current={active ? 'page' : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Search */}
        <div className="header-search-wrap">
          <form
            className="header-search"
            onSubmit={handleSearch}
            role="search"
          >
            <input
              type="search"
              placeholder="Search sarees…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
              aria-autocomplete="list"
              aria-expanded={showSuggestions}
              aria-controls="header-search-suggestions"
              autoComplete="off"
            />

            <button type="submit" aria-label="Search">
              <SearchIcon size={20} />
            </button>
          </form>

          {showSuggestions && (
            <div
              className="header-search-suggestions"
              id="header-search-suggestions"
              aria-label="Search suggestions"
            >

              {/* Category suggestions */}
              {suggestions.categories.length > 0 && (
                <div className="suggestion-group">
                  <p>Categories</p>

                  {suggestions.categories.map((category) => (
                    <Link
                      key={category.slug}
                      to={`/category/${category.slug}`}
                      onClick={() => setSearchQuery('')}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Product suggestions */}
              {suggestions.products.length > 0 && (
                <div className="suggestion-group">
                  <p>Products</p>

                  {suggestions.products.slice(0, 5).map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.slug}`}
                      className="suggestion-product"
                      onClick={() => setSearchQuery('')}
                    >
                      <SafeImage
                        src={product.image}
                        alt=""
                        label={product.name}
                        className="suggestion-thumb"
                        width="44"
                        height="56"
                        loading="lazy"
                      />

                      <span className="suggestion-name">
                        {product.name}
                      </span>

                      <span className="suggestion-price">
                        {formatPrice(product.price)}
                      </span>
                    </Link>
                  ))}

                  {/* See all search results */}
                  <Link
                    to={`/shop?q=${encodeURIComponent(searchQuery.trim())}`}
                    className="suggestion-all"
                    onClick={() => setSearchQuery('')}
                  >
                    See all results →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Header actions */}
        <div className="header-actions">

          <IconButton
            label={loggedIn ? 'My Account' : 'Log in'}
            onClick={handleAccount}
            className="account-btn"
          >
            <UserIcon size={24} />
          </IconButton>

          <IconLink
            label="Wishlist"
            to="/wishlist"
            count={wishlistCount}
            active={location.pathname === '/wishlist'}
            className="wishlist-link"
          >
            <HeartIcon
              size={24}
              fill={wishlistCount > 0 ? 'currentColor' : 'none'}
            />
          </IconLink>

          <IconButton
            label="Cart"
            onClick={() => open('cart')}
            count={cartCount}
            className="cart-btn"
          >
            <CartIcon size={24} />
          </IconButton>

          {/* Mobile hamburger menu */}
          <IconButton
            label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => (menuOpen ? close() : open('menu'))}
            className={`menu-btn${menuOpen ? ' is-open' : ''}`}
          >
            {menuOpen ? (
              <CloseIcon size={26} />
            ) : (
              <MenuIcon size={26} />
            )}
          </IconButton>

        </div>
      </div>
    </header>
  );
}
