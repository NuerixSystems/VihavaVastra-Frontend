// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ProductCard from './ProductCard';

const mocks = vi.hoisted(() => ({ add: vi.fn() }));
vi.mock('react-router-dom', () => ({ Link: ({ children, ...props }) => <a {...props}>{children}</a>, useNavigate: () => vi.fn() }));
vi.mock('../context/StoreContext', () => ({
  useStore: () => ({ toggleWishlist: vi.fn(), isWishlisted: () => false, isAtMax: () => false }),
}));
vi.mock('../hooks/useAddToCart', () => ({ useAddToCart: () => mocks.add }));
vi.mock('../services/catalog', () => ({ getCategory: () => null }));
vi.mock('./SafeImage', () => ({ default: () => null }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it('shows why an item could not be added instead of doing nothing', async () => {
  mocks.add.mockResolvedValue({ ok: false, reason: 'busy', message: 'Your cart is updating. Please try again.' });
  render(<ProductCard product={{ id: 'saree', slug: 'saree', name: 'Saree', price: 100, stock_quantity: 3, designs: [] }} />);
  fireEvent.click(screen.getByText('Add to cart'));
  expect((await screen.findByRole('alert')).textContent).toBe('Your cart is updating. Please try again.');
});
