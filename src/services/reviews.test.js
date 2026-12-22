import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
}));

vi.mock('./api', () => ({
  api: mocks.api,
}));

import { fetchProductReviews, submitProductReview } from './reviews';

describe('product review service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits a review with the common API field names', async () => {
    mocks.api.mockResolvedValue({
      id: 12,
      customerName: 'Asha S',
      rating: 5,
      title: 'Beautiful saree',
      body: 'Excellent quality and finish.',
      verifiedPurchase: true,
      createdAt: '2026-12-22T10:00:00Z',
      updatedAt: '2026-12-22T10:00:00Z',
      status: 'approved',
    });

    const review = await submitProductReview('silk-saree', {
      rating: 5,
      title: 'Beautiful saree',
      body: 'Excellent quality and finish.',
    });

    expect(mocks.api).toHaveBeenCalledWith(
      '/products/silk-saree/reviews',
      {
        method: 'POST',
        body: {
          rating: 5,
          title: 'Beautiful saree',
          body: 'Excellent quality and finish.',
        },
      }
    );
    expect(review).toMatchObject({
      id: '12',
      name: 'Asha S',
      title: 'Beautiful saree',
      status: 'approved',
    });

  });

  it('uses the server review summary and verified-purchase flag', async () => {
    mocks.api.mockResolvedValue({
      summary: {
        average: 5,
        count: 10,
        distribution: { 5: 10, 4: 0, 3: 0, 2: 0, 1: 0 },
      },
      reviews: [{
        id: 12,
        customerName: 'Asha S',
        rating: 5,
        title: 'Beautiful saree',
        body: 'Excellent quality and finish.',
        verifiedPurchase: true,
        createdAt: '2026-12-22T10:00:00Z',
      }],
      pagination: { limit: 20, offset: 0, total: 10 },
    });

    const result = await fetchProductReviews('silk-saree');

    expect(result.summary.count).toBe(10);
    expect(result.summary.distribution[5]).toBe(10);
    expect(result.reviews[0].verified).toBe(true);
    expect(result.pagination.totalPages).toBe(1);
  });
});
