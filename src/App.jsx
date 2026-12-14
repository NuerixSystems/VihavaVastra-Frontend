
import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import Header from './components/Header';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import MenuPanel from './components/MenuPanel';
import SearchPanel from './components/SearchPanel';
import LoginPanel from './components/LoginPanel';
import CartPanel from './components/CartPanel';
import PendingCartAdd from './components/PendingCartAdd';
import MobileTabBar from './components/MobileTabBar';
import FloatingContact from './components/FloatingContact';

import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import Wishlist from './pages/Wishlist';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';

import Contact from './pages/Contact';
import About from './pages/About';

import {
  Privacy,
  ReturnPolicy,
  ShippingPolicy,
  Terms
} from './pages/Legal';

import NotFound from './pages/NotFound';

import AccountPage from './pages/AccountPage';
import EditProfilePage from './pages/EditProfilePage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import OrdersPage from './pages/OrdersPage';
import EnquiryPage from './pages/EnquiryPage';
import AddressBook from './pages/AddressBook';

import { useDocumentTitle } from './hooks/useDocumentTitle';
import { useUI } from './context/UIContext';


/* =========================================
   ROUTE EFFECTS
========================================= */

function RouteEffects() {
  const { pathname, hash } = useLocation();
  const { close } = useUI();

  // SEO and canonical URL
  useEffect(() => {
    const siteUrl = (
      import.meta.env.VITE_SITE_URL || window.location.origin
    ).replace(/\/+$/, '');

    const canonicalUrl = `${siteUrl}${pathname === '/' ? '/' : pathname}`;

    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute('href', canonicalUrl);

    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute('content', canonicalUrl);

    // Private pages should not appear in search engines
    const privateRoutes = [
      '/account',
      '/cart',
      '/checkout',
      '/enquiry',
      '/orders',
      '/wishlist'
    ];

    const shouldHideFromSearch = privateRoutes.some(
      (route) =>
        pathname === route ||
        pathname.startsWith(`${route}/`)
    ) || pathname.startsWith('/order/');

    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute(
        'content',
        shouldHideFromSearch
          ? 'noindex,follow'
          : 'index,follow'
      );

  }, [pathname]);


  // Scroll to top on route change
  useEffect(() => {
    if (hash) {
      document.querySelector(hash)?.scrollIntoView();
    } else {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant'
      });
    }
  }, [pathname, hash]);


  // Close panels on navigation
  useEffect(() => {
    close();
  }, [pathname, close]);


  return null;
}


/* =========================================
   PAGE ERROR BOUNDARY
========================================= */

function Page({ children }) {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary resetKey={pathname}>
      {children}
    </ErrorBoundary>
  );
}


/* =========================================
   HOME ROUTE
========================================= */

function HomeRoute() {
  useDocumentTitle('');

  return <Home />;
}


/* =========================================
   MAIN APP
========================================= */

export default function App() {
  return (
    <>
      {/* Route Effects */}
      <RouteEffects />


      {/* Isolated Demo Warning */}
      {import.meta.env.VITE_ISOLATED_DEMO === '1' && (
        <p
          role="status"
          style={{
            background: '#8b0000',
            color: 'white',
            padding: '12px',
            textAlign: 'center',
            margin: 0
          }}
        >
          ISOLATED TEST ONLY — Do not make real payments.
          Orders and stock are test data.
        </p>
      )}


      {/* Website Header */}
      <Header />


      {/* Main Content */}
      <main>
        <Page>
          <Routes>

            {/* =================================
                MAIN PAGES
            ================================= */}

            <Route
              path="/"
              element={<HomeRoute />}
            />

            <Route
              path="/category/:slug"
              element={<CategoryPage />}
            />

            <Route
              path="/shop"
              element={<Shop />}
            />

            <Route
              path="/product/:slug"
              element={<ProductPage />}
            />


            {/* =================================
                SHOPPING PAGES
            ================================= */}

            <Route
              path="/wishlist"
              element={<Wishlist />}
            />

            <Route
              path="/cart"
              element={<CartPage />}
            />

            <Route
              path="/checkout"
              element={<Checkout />}
            />

            <Route
              path="/order/:id"
              element={<OrderSuccess />}
            />


            {/* =================================
                INFORMATION PAGES
            ================================= */}

            <Route
              path="/about"
              element={<About />}
            />

            <Route
              path="/contact"
              element={<Contact />}
            />


            {/* =================================
                LEGAL PAGES
            ================================= */}

            <Route
              path="/privacy"
              element={<Privacy />}
            />

            <Route
              path="/terms"
              element={<Terms />}
            />

            <Route
              path="/shipping-policy"
              element={<ShippingPolicy />}
            />

            <Route
              path="/return-policy"
              element={<ReturnPolicy />}
            />


            {/* =================================
                ACCOUNT PAGES
            ================================= */}

            <Route
              path="/account"
              element={<AccountPage />}
            />

            <Route
              path="/account/edit"
              element={<EditProfilePage />}
            />

            <Route
              path="/account/password"
              element={<ChangePasswordPage />}
            />

            <Route
              path="/account/addresses"
              element={<AddressBook />}
            />


            {/* =================================
                ORDERS & ENQUIRIES
            ================================= */}

            <Route
              path="/orders"
              element={<OrdersPage />}
            />

            <Route
              path="/enquiry"
              element={<EnquiryPage />}
            />


            {/* =================================
                404 PAGE
            ================================= */}

            <Route
              path="*"
              element={<NotFound />}
            />

          </Routes>
        </Page>
      </main>


      {/* Website Footer */}
      <Footer />


      {/* Mobile Navigation */}
      <MobileTabBar />
      <FloatingContact />


      {/* Side Panels */}
      <MenuPanel />
      <SearchPanel />
      <LoginPanel />
      <CartPanel />


      {/* Pending Cart Add */}
      <PendingCartAdd />

    </>
  );
}
