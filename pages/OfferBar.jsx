
import './OfferBar.css';

const offers = [
  '✨ Special Offers on Beautiful Sarees',
  '🚚 Free Shipping on Selected Orders',
  '💖 Discover Our Latest Collections',
  '🎁 Shop Your Favourite Sarees Today',
];

export default function OfferBar() {
  return (
    <div className="offer-bar">
      <div className="offer-track">
        {[...offers, ...offers].map((offer, index) => (
          <span className="offer-item" key={index}>
            {offer}
            <span className="offer-separator">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
