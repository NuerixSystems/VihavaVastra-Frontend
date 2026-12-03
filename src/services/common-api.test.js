// @vitest-environment jsdom
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { hydrateCatalog, getCategories, getProductById } from './catalog';
import { signup } from './auth';
import { serverAddItem, serverUpdateItem } from './cart';
import { createAddress } from './address';
import { getOrder, placeOrderRemote } from './orders';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json' },
});

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('common e-commerce API', () => {
  it('loads category and product slugs used by cart and detail pages', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      if (url.endsWith('/categories')) return json([{ id: 2, slug: 'sarees', name: 'Sarees' }]);
      if (url.endsWith('/products')) return json([{
        id: 9, slug: 'silk-saree', name: 'Silk saree', category_id: 2,
        description: '', price: '1250.50', image: '', stock_quantity: 3,
      }]);
      throw new Error(`Unexpected request ${url}`);
    }));
    await hydrateCatalog();
    expect(getCategories()[0]).toMatchObject({ categoryId: 2, slug: 'sarees' });
    expect(getProductById('silk-saree')).toMatchObject({
      id: 'silk-saree', productId: 9, categorySlug: 'sarees', price: 1250.5,
    });
  });

  it('propagates unavailable catalog errors instead of showing an empty shop', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ detail: 'E-commerce database is not configured' }, 503)));
    await expect(hydrateCatalog()).rejects.toThrow('E-commerce database is not configured');
  });

  it('uses the shared signup, cart and address contracts', async () => {
    const fetch = vi.fn(async (url) => {
      if (url.endsWith('/auth/signup')) return json({
        token: 'test-token', customer: { id: 5, name: 'Test', email: 'test@example.com' },
      });
      if (url.endsWith('/addresses')) return json({
        id: 7, name: 'Test', email: 'test@example.com', phone: '9876543210',
        addressLine: 'First street', city: 'Chennai', state: 'TN', pincode: '600001', isDefault: true,
      });
      return json({ items: [], subtotal: '0.00', count: 0 });
    });
    vi.stubGlobal('fetch', fetch);
    const session = await signup({ name: 'Test', email: 'test@example.com', password: 'password1' });
    expect(session.token).toBe('test-token');
    await serverAddItem({ productId: 'silk-saree', qty: 2 });
    const [cartUrl, cartOptions] = fetch.mock.calls[1];
    expect(cartUrl).toContain('/api/stores/vihana/cart/items');
    expect(JSON.parse(cartOptions.body)).toEqual({ productId: 'silk-saree', designId: null, qty: 2 });
    expect(cartOptions.headers.Authorization).toBe('Bearer test-token');
    await serverUpdateItem(3, 4);
    expect(fetch.mock.calls[2][1].method).toBe('PATCH');
    const address = await createAddress({
      name: 'Test', phone: '9876543210', addressLine: 'First street',
      city: 'Chennai', state: 'TN', pincode: '600001', isDefault: true,
    });
    expect(address.id).toBe(7);
    expect(JSON.parse(fetch.mock.calls[3][1].body).email).toBe('test@example.com');
  });

  it('sends an idempotency key and preserves tenant payment details from an order', async () => {
    const fetch = vi.fn(async () => json({ order: {
      id: 'EC123', total: 1200, status: 'Pending', payment_status: 'pending', items: [],
      payment: { upi_id: 'store@bank', payee_name: 'Store', amount: 1200 },
    } }));
    vi.stubGlobal('fetch', fetch);
    const order = await placeOrderRemote({ addressId: 7, requestId: 'request-123456', notes: '' });
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      address_id: 7, request_id: 'request-123456', notes: '',
    });
    expect(order.payment.upi_id).toBe('store@bank');
    expect((await getOrder('EC123')).payment.payee_name).toBe('Store');
  });
});
