import { api } from './api';
import { emptySummary } from '../utils/reviews';

export const PAGE_SIZE = 20;
export const emptyReviews = () => ({ reviews: [], summary: emptySummary(), pagination: { page: 1, pageSize: PAGE_SIZE, total: 0, totalPages: 0 } });

const normalize = (row) => ({
  id: String(row.id ?? row.review_id),
  productId: row.productId ?? row.product_id,
  rating: Number(row.rating || 0),
  title: row.title ?? row.review_title ?? '',
  body: row.body ?? row.review_text ?? '',
  name: row.customerName ?? row.customer_name ?? 'Verified customer',
  verified: row.verified ?? row.verifiedPurchase ?? row.verified_purchase ?? false,
  createdAt: row.createdAt ?? row.created_at,
  status: row.status ?? (row.is_approved ? 'approved' : 'pending'),
});

export async function fetchProductReviews(productId, { page = 1 } = {}) {
  const offset = (page - 1) * PAGE_SIZE;
  const data = await api(`/products/${encodeURIComponent(String(productId))}/reviews?limit=${PAGE_SIZE}&offset=${offset}`);
  const rows = Array.isArray(data?.reviews) ? data.reviews : [];
  const count = Number(data?.summary?.count ?? data?.total_reviews ?? 0);
  const average = Number(data?.summary?.average ?? data?.average_rating ?? 0);
  const distribution = data?.summary?.distribution ?? {};
  const pagination = data?.pagination ?? {};
  const reviews = rows.map(normalize);
  return {
    reviews,
    summary: { ...emptySummary(), count, average, distribution },
    pagination: {
      page,
      pageSize: PAGE_SIZE,
      total: Number(pagination.total ?? count),
      totalPages: Math.ceil(Number(pagination.total ?? count) / PAGE_SIZE),
    },
  };
}

export async function submitProductReview(productId, { rating, title, body }) {
  const data = await api(`/products/${encodeURIComponent(String(productId))}/reviews`, {
    method: 'POST',
    body: { rating: Number(rating), title: title || '', body: body || '' },
  });
  return data ? normalize(data) : null;
}
export async function fetchMyReviewStatus() { return { canReview: true, review: null, reason: null }; }
export async function updateMyReview() { throw new Error('Editing an existing review is not supported by the Vihana API.'); }
export async function deleteMyReview() { throw new Error('Deleting a submitted review is not supported by the Vihana API.'); }
