import { useState } from 'react';
import { useUI } from '../context/UIContext';
import { getSession } from '../services/session';
import { useProductReviews } from '../hooks/useProductReviews';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';
import StarRating from './StarRating';
import './Reviews.css';

export default function ReviewsSection({ product }) {
  const { open } = useUI();
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState('');
  const { status, reviews, summary, error, reload } = useProductReviews(product.id);

  const startReview = () => {
    if (!getSession()) { open('login'); setNotice('Please log in to submit a review.'); return; }
    setNotice('');
    setShowForm(true);
  };

  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <div className="section-head">
        <div>
          <h2 id="reviews-title" className="section-title">Customer reviews</h2>
          <p className="section-sub">{status === 'error' ? 'Reviews are unavailable.' : summary.count ? `${summary.count} review(s) · ${Number(summary.average || 0).toFixed(1)} / 5` : 'No approved reviews yet'}</p>
          {summary.count > 0 && <StarRating value={summary.average} size={20} />}
        </div>
        <button type="button" className="btn" onClick={startReview}>Write a review</button>
      </div>
      {notice && <p className="form-hint" role="status">{notice}</p>}
      {showForm && (
        <ReviewForm
          product={product}
          onCancel={() => setShowForm(false)}
          onSaved={(saved) => {
            setShowForm(false);
            setNotice(
              saved?.status === 'approved'
                ? 'Thank you. Your review is published.'
                : 'Thank you. Your review has been submitted and is waiting for admin approval.'
            );
            reload();
          }}
        />
      )}
      {status === 'loading' && <p>Loading reviews…</p>}
      {status === 'error' && <p className="field-error" role="alert">{error}</p>}
      {status === 'ready' && reviews.length === 0 && <p className="muted">Be the first to share your experience.</p>}
      {reviews.length > 0 && <div className="reviews-list">{reviews.map((review) => <ReviewCard key={review.id} review={review} />)}</div>}
    </section>
  );
}
