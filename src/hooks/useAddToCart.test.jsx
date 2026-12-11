// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAddToCart } from './useAddToCart';

const mocks = vi.hoisted(() => ({
  add: vi.fn(), navigate: vi.fn(), open: vi.fn(), setPending: vi.fn(),
}));
vi.mock('react-router-dom', () => ({ useNavigate: () => mocks.navigate }));
vi.mock('../context/StoreContext', () => ({ useStore: () => ({ addToCart: mocks.add }) }));
vi.mock('../context/UIContext', () => ({
  useUI: () => ({ open: mocks.open, setPendingAdd: mocks.setPending }),
}));

beforeEach(() => vi.clearAllMocks());

describe('add to cart navigation', () => {
  it('does not navigate on server failure', async () => {
    mocks.add.mockResolvedValue({ ok: false, reason: 'server-error', message: 'Out of stock' });
    const { result } = renderHook(() => useAddToCart());
    let response;
    await act(async () => { response = await result.current('saree'); });
    expect(response.message).toBe('Out of stock');
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it('opens the cart after a successful add', async () => {
    mocks.add.mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useAddToCart());
    await act(async () => { await result.current('saree'); });
    expect(mocks.navigate).toHaveBeenCalledWith('/cart');
  });

  it('remembers a guest item and requests login', async () => {
    mocks.add.mockResolvedValue({ ok: false, reason: 'login-required' });
    const { result } = renderHook(() => useAddToCart());
    await act(async () => { await result.current('saree', null, 91, 2); });
    expect(mocks.setPending).toHaveBeenCalledWith({ id: 'saree', designId: null, variantId: 91, qty: 2 });
    expect(mocks.open).toHaveBeenCalledWith('login');
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
