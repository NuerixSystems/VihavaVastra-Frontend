// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CartPage from './CartPage';
import { formatPrice } from '../utils/format';

const mocks = vi.hoisted(() => ({ store: null }));

vi.mock('react-router-dom', () => ({
  Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
  useNavigate: () => vi.fn(),
}));
vi.mock('../context/StoreContext', () => ({ useStore: () => mocks.store }));
vi.mock('../hooks/useDocumentTitle', () => ({ useDocumentTitle: () => {} }));
vi.mock('../hooks/useCheckoutStatus', () => ({
  useCheckoutStatus: () => ({ available: false, loading: false, error: '' }),
}));

beforeEach(() => {
  mocks.store = {
    lines: [{
      key: 'frocks::41',
      product: { slug: 'frocks', name: 'Frocks', price: 800, image: '' },
      design: null,
      variant: { size: 'XL' },
      price: 700,
      qty: 2,
    }],
    cartTotal: 1400,
    cartCount: 2,
    maxQty: 10,
    setQty: vi.fn(),
    removeFromCart: vi.fn(),
    cartError: '',
  };
});

describe('cart page variants', () => {
  it('displays the selected size and its variant-specific price', () => {
    render(<CartPage />);

    expect(screen.getByText('Size: XL')).toBeTruthy();
    expect(screen.getByText(`${formatPrice(700)} each`)).toBeTruthy();
    expect(screen.getAllByText(formatPrice(1400))).toHaveLength(3);
  });
});
