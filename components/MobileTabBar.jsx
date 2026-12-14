import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { useIsLoggedIn } from '../hooks/useIsLoggedIn';
import { CartIcon, HeartIcon, UserIcon } from './Icons';
import './MobileTabBar.css';

const HomeIcon = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v10h13V10" /><path d="M10 20v-5.5h4V20" />
  </svg>
);
const ShopIcon = (props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
  </svg>
);

function Tab({ children, label, count }) {
  return (
    <>
      <span className="tab-icon">
        {children}
        {count > 0 && <span className="badge" aria-hidden="true">{count > 99 ? '99+' : count}</span>}
      </span>
      <span className="tab-label">{label}{count > 0 && <span className="visually-hidden"> ({count})</span>}</span>
    </>
  );
}

// Phone-only bottom navigation for the actions shoppers use most. Hidden from 900px up (see CSS).
export default function MobileTabBar() {
  const { cartCount, wishlistCount } = useStore();
  const { open } = useUI();
  const loggedIn = useIsLoggedIn();
  const navigate = useNavigate();

  const handleAccount = () => (loggedIn ? navigate('/account') : open('login'));

  return (
    <nav className="tabbar" aria-label="Quick navigation">
      <NavLink to="/" end className="tab"><Tab label="Home"><HomeIcon /></Tab></NavLink>
      <NavLink to="/shop" className="tab"><Tab label="Shop"><ShopIcon /></Tab></NavLink>
      <NavLink to="/wishlist" className="tab"><Tab label="Wishlist" count={wishlistCount}><HeartIcon size={24} /></Tab></NavLink>
      <button type="button" className="tab" onClick={() => open('cart')}><Tab label="Cart" count={cartCount}><CartIcon size={24} /></Tab></button>
      <button type="button" className="tab" onClick={handleAccount}><Tab label={loggedIn ? 'Account' : 'Log in'}><UserIcon size={24} /></Tab></button>
    </nav>
  );
}
