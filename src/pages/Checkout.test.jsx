// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import Checkout from './Checkout';

const mocks = vi.hoisted(() => ({ placeOrder: vi.fn(), refreshCart: vi.fn(), open: vi.fn() }));
vi.mock('../context/StoreContext', () => ({
  useStore: () => ({
    lines: [{ key: '1', qty: 1, product: { name: 'Saree', price: 100 } }],
    cartTotal: 100,
    refreshCart: mocks.refreshCart,
  }),
}));
vi.mock('../context/UIContext', () => ({ useUI: () => ({ open: mocks.open }) }));
vi.mock('../hooks/useCheckoutStatus', () => ({
  useCheckoutStatus: () => ({
    available: true,
    loading: false,
    razorpay_enabled: false,
    cod_enabled: true,
  }),
}));
vi.mock('../hooks/useIsLoggedIn', () => ({ useIsLoggedIn: () => true }));
vi.mock('../services/auth', () => ({ getSession: () => ({ customer: { id: 1, email: 'account@example.com' } }) }));
vi.mock('../services/address', () => ({
  getAddresses: async () => [{ id: 7, name: 'Test', addressLine: 'Street', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', isDefault: true }],
  createAddress: vi.fn(),
}));
vi.mock('../services/orders', () => ({ placeOrderRemote: mocks.placeOrder, submitOrderUtr: vi.fn(), getShippingQuote: vi.fn().mockResolvedValue({ shipping_amount: 100 }) }));

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.clearAllMocks();
});

it('limits delivery notes to the backend limit when placing an order', async () => {
  mocks.placeOrder.mockResolvedValue({
    id: 'EC123',
    paymentStatus: 'paid',
    paymentMethod: 'COD',
    total: 100,
  });
  const user = userEvent.setup();
  render(<MemoryRouter><Checkout /></MemoryRouter>);
  const notes = await screen.findByPlaceholderText('Add landmark or delivery instructions…');
  await user.click(notes);
  await user.paste('a'.repeat(501));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Place COD order' }).disabled).toBe(false));
  await user.click(screen.getByRole('button', { name: 'Place COD order' }));
  await waitFor(() => expect(mocks.placeOrder).toHaveBeenCalledWith(
    expect.objectContaining({
      addressId: 7,
      email: 'account@example.com',
      notes: 'a'.repeat(500),
      paymentMethod: 'cod',
    }),
  ));
});

it('requires a valid email before placing an order', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><Checkout /></MemoryRouter>);
  const email = await screen.findByLabelText('Email address');
  await user.clear(email);
  await user.type(email, 'not-an-email');
  await user.click(screen.getByRole('button', { name: 'Place COD order' }));

  expect(email.checkValidity()).toBe(false);
  expect(mocks.placeOrder).not.toHaveBeenCalled();
});
