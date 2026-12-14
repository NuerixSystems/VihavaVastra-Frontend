import { Link } from 'react-router-dom';
import SafeImage from './SafeImage';
import { ArrowRightIcon } from './Icons';
import './Hero.css';

// Home hero: brand message on the left, up to three arch-framed product photos on the right.
// Photos come from the live catalogue; with none, the arches render as soft gold placeholders.
export default function Hero({ products = [] }) {
  const shots = products.filter((p) => p.image).slice(0, 3);
  const frames = shots.length ? shots : [null];

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-inner container">
        <div className="hero-copy">
          <p className="hero-kicker"><span aria-hidden="true" />Vihana Vastra – Online Store for Women's Clothing and Fashion Apparel.</p>
          <h1 id="hero-title">Drape yourself in <em>timeless elegance.</em></h1>
          <p className="hero-text">Discover beautiful sarees for celebrations, cherished moments and everyday grace.</p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn--gold hero-cta">Explore the collection <ArrowRightIcon size={18} /></Link>
            <a href="#categories" className="hero-link">Browse categories</a>
          </div>
        </div>

        <div className={`hero-arches hero-arches--${frames.length}`} aria-hidden={shots.length ? undefined : 'true'}>
          {frames.map((product, i) => (
            <Link key={product?.id ?? 'placeholder'} to={product ? `/product/${product.slug}` : '/shop'} className="hero-arch" tabIndex={shots.length ? undefined : -1}
              aria-label={product ? `View ${product.name}` : undefined}>
              {product
                ? <SafeImage src={product.image} alt="" label={product.name} className="hero-arch-img" loading={i === 0 ? 'eager' : 'lazy'} />
                : <span className="hero-arch-empty" />}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
