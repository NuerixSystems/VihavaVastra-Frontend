
import { useEffect, useState } from 'react';
import { fetchStoreOffers } from '../src/services/offers';
import './OfferBar.css';

export default function OfferBar() {
  const [offers, setOffers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchStoreOffers()
      .then((items) => {
        if (active) setOffers(Array.isArray(items) ? items : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load offers.');
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <div className="offer-bar" role="alert">{error}</div>;
  }

  if (!offers.length) return null;

  return (
    <div className="offer-bar">
      <div className="offer-track" aria-label="Current offers">
        {[...offers, ...offers].map((offer, index) => (
          <span className="offer-item" key={`${offer.id}-${index}`}>
            {offer.text}
            <span className="offer-separator">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
