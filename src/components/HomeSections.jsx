import { Link } from 'react-router-dom';
import { BRAND } from '../config';
import { getCategories } from '../services/catalog';
import ProductGrid from './ProductGrid';
import SectionHead from './SectionHead';
import { ArrowRightIcon, AwardIcon, ChatIcon, GemIcon } from './Icons';
import './HomeSections.css';

const FEATURES = [
  { icon: GemIcon, title: 'Curated collection', text: 'Sarees chosen for their weave, finish and drape — from festive silks to everyday cottons.' },
  { icon: ChatIcon, title: 'Ask us anything', text: 'Not sure about a shade or fabric? Send an enquiry and we will help you choose.' },
  { icon: AwardIcon, title: 'Secure ordering', text: 'Simple checkout with your saved addresses and easy order tracking.' },
];

export function OurStory() {
  // Real catalogue imagery as the banner backdrop; plain gradient if none is available.
  const image = getCategories().find((c) => c.image)?.image;
  const style = image ? { '--story-img': `url("${image}")` } : undefined;
  return (
    <section className="story" style={style} aria-labelledby="story-title">
      <div className="story-inner">
        <p className="eyebrow story-eyebrow">Our story</p>
        <h2 id="story-title" className="story-title">Tradition, woven for you</h2>
        <p className="story-text">{BRAND.description}</p>
        <Link to="/about" className="btn btn--gold">Read our story <ArrowRightIcon size={18} /></Link>
      </div>
    </section>
  );
}

export function FeaturedProducts({ products }) {
  if (!products.length) return null;
  return (
    <section className="section home-section" aria-labelledby="picks-title">
      <div className="container">
        <SectionHead id="picks-title" eyebrow="Our picks" title="Shop our favourites" sub="Pieces we love most from the latest collection." to="/shop" />
        <ProductGrid products={products} variant="picks" />
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  return (
    <section className="section home-section" aria-labelledby="why-title">
      <div className="container">
        <SectionHead id="why-title" title={`Why ${BRAND.name}`} centered />
        <ul className="why-grid">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="why-card">
              <span className="why-icon"><Icon size={26} /></span>
              <h3 className="why-card-title">{title}</h3>
              <p className="why-card-text">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
