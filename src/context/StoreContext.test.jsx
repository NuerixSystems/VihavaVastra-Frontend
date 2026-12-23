// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider, useStore } from './StoreContext';

const mocks = vi.hoisted(() => ({
  fetchCart: vi.fn(),
  addItem: vi.fn(),
  removeItem: vi.fn(),
  fetchOffers: vi.fn(),
  session: { token: 'test-token', customer: { id: '1' } },
  listeners: new Set(),
}));

vi.mock('../services/api', () => ({ apiEnabled: () => true }));
vi.mock('../services/offers', () => ({
  fetchStoreOffers: mocks.fetchOffers,
}));
vi.mock('../services/catalog', () => ({
  getProductById: (id) => {
    if (id === 'saree') return { id, categoryId: 1, designs: [], price: 100 };
    if (id === 'frocks') return { id, categoryId: 2, slug: id, name: 'Frocks', designs: [], price: 800, image: '' };
    return null;
  },
}));
vi.mock('../services/session', () => ({
  getSession: () => mocks.session,
  getToken: () => mocks.session?.token ?? null,
  subscribeSession: (callback) => {
    mocks.listeners.add(callback);
    return () => mocks.listeners.delete(callback);
  },
}));
vi.mock('../services/cart', () => ({
  fetchServerCart: mocks.fetchCart,
  serverAddItem: mocks.addItem,
  serverRemoveItem: mocks.removeItem,
  serverUpdateItem: vi.fn(),
  serverClearCart: vi.fn(),
}));

function CartProbe() {
  const { addToCart, cartCount } = useStore();
  return <><button onClick={() => void addToCart('saree')}>Add</button><output>{cartCount}</output></>;
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  mocks.session = { token: 'test-token', customer: { id: '1' } };
  mocks.fetchOffers.mockResolvedValue([]);
  mocks.removeItem.mockResolvedValue({ items: [] });
  mocks.listeners.clear();
});
afterEach(cleanup);

describe('server cart synchronization', () => {
  it('removes unavailable server cart items before rendering the cart', async () => {
    mocks.fetchCart
      .mockResolvedValueOnce({
        items: [
          { id: 21, productId: 'test-product', qty: 1 },
          { id: 22, productId: 'saree', qty: 1 },
        ],
      })
      .mockResolvedValueOnce({
        items: [
          { id: 22, productId: 'saree', qty: 1 },
        ],
      });

    const wrapper = ({ children }) => <StoreProvider>{children}</StoreProvider>;
    const { result } = renderHook(() => useStore(), { wrapper });

    await waitFor(() => expect(result.current.lines).toHaveLength(1));
    expect(mocks.removeItem).toHaveBeenCalledWith(21);
    expect(result.current.lines[0].product.id).toBe('saree');
  });

  it('applies the highest active offer to a guest cart', async () => {
    mocks.session = null;
    mocks.fetchOffers.mockResolvedValue([
      { id: 1, discount_percent: 5 },
      { id: 2, discount_percent: 10 },
    ]);
    localStorage.setItem(
      'vihana-vastra:store:v1',
      JSON.stringify({
        cart: [{ id: 'saree', qty: 1 }],
        wishlist: [],
      }),
    );

    const wrapper = ({ children }) => <StoreProvider>{children}</StoreProvider>;
    const { result } = renderHook(() => useStore(), { wrapper });

    await waitFor(() => expect(result.current.cartDiscountPercent).toBe(10));
    expect(result.current.cartSubtotal).toBe(100);
    expect(result.current.cartDiscountAmount).toBe(10);
    expect(result.current.cartTotal).toBe(90);
  });

  it('checks the full cart minimum and discounts only selected categories', async () => {
    mocks.session = null;
    mocks.fetchOffers.mockResolvedValue([
      {
        id: 1,
        discount_percent: 10,
        eligible_category_ids: [1],
        minimum_purchase: 2000,
      },
    ]);
    localStorage.setItem(
      'vihana-vastra:store:v1',
      JSON.stringify({
        cart: [
          { id: 'saree', qty: 10 },
          { id: 'frocks', qty: 2 },
        ],
        wishlist: [],
      }),
    );

    const wrapper = ({ children }) => <StoreProvider>{children}</StoreProvider>;
    const { result } = renderHook(() => useStore(), { wrapper });

    await waitFor(() => expect(result.current.cartDiscountPercent).toBe(10));
    expect(result.current.cartSubtotal).toBe(2600);
    expect(result.current.cartDiscountAmount).toBe(100);
    expect(result.current.cartTotal).toBe(2500);
  });

  it('uses the selected variant size and price for each cart line', async () => {
    mocks.fetchCart.mockResolvedValue({
      items: [
        { id: 10, product_id: 'frocks', variant_id: 41, size: 'XL', price: 700, qty: 2 },
        { id: 11, product_id: 'frocks', variant_id: 42, size: 'XXL', price: 800, qty: 1 },
      ],
    });
    const wrapper = ({ children }) => <StoreProvider>{children}</StoreProvider>;
    const { result } = renderHook(() => useStore(), { wrapper });

    await waitFor(() => expect(result.current.lines).toHaveLength(2));

    expect(result.current.lines.map(({ variant, price }) => [variant.size, price])).toEqual([
      ['XL', 700],
      ['XXL', 800],
    ]);
    expect(result.current.lines[0].key).not.toBe(result.current.lines[1].key);
    expect(result.current.cartTotal).toBe(2200);
  });

  it('does not replace a successful add with an older cart fetch', async () => {
    let resolveFetch;
    mocks.fetchCart.mockReturnValue(new Promise((resolve) => { resolveFetch = resolve; }));
    mocks.addItem.mockResolvedValue({ items: [{ id: 1, productId: 'saree', qty: 1 }] });
    render(<StoreProvider><CartProbe /></StoreProvider>);
    fireEvent.click(screen.getByText('Add'));
    expect(await screen.findByText('1')).not.toBeNull();
    await act(async () => { resolveFetch({ items: [] }); });
    expect(screen.getByText('1')).not.toBeNull();
  });

  it('does not copy an old customer’s pending add into a new session', async () => {
    let resolveAdd;
    mocks.fetchCart.mockResolvedValue({ items: [] });
    mocks.addItem.mockReturnValue(new Promise((resolve) => { resolveAdd = resolve; }));
    render(<StoreProvider><CartProbe /></StoreProvider>);
    fireEvent.click(screen.getByText('Add'));
    await act(async () => {
      mocks.session = { token: 'other-token', customer: { id: '2' } };
      mocks.listeners.forEach((callback) => callback());
    });
    await act(async () => { resolveAdd({ items: [{ id: 1, productId: 'saree', qty: 1 }] }); });
    expect(screen.getByText('0')).not.toBeNull();
  });

  it('clears the previous customer’s cart immediately on a session change', async () => {
    let resolveNewCart;
    mocks.fetchCart
      .mockResolvedValueOnce({ items: [{ id: 1, productId: 'saree', qty: 1 }] })
      .mockReturnValueOnce(new Promise((resolve) => { resolveNewCart = resolve; }));
    render(<StoreProvider><CartProbe /></StoreProvider>);
    expect(await screen.findByText('1')).not.toBeNull();
    await act(async () => {
      mocks.session = { token: 'other-token', customer: { id: '2' } };
      mocks.listeners.forEach((callback) => callback());
    });
    expect(screen.getByText('0')).not.toBeNull();
    await act(async () => { resolveNewCart({ items: [] }); });
  });

  it('does not send a second add while another cart update is pending', async () => {
    let resolveAdd;
    mocks.fetchCart.mockResolvedValue({ items: [] });
    mocks.addItem.mockReturnValue(new Promise((resolve) => { resolveAdd = resolve; }));
    render(<StoreProvider><CartProbe /></StoreProvider>);
    fireEvent.click(screen.getByText('Add'));
    fireEvent.click(screen.getByText('Add'));
    expect(mocks.addItem).toHaveBeenCalledTimes(1);
    await act(async () => { resolveAdd({ items: [{ id: 1, productId: 'saree', qty: 1 }] }); });
    expect(screen.getByText('1')).not.toBeNull();
  });
});
