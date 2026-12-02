import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../config';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getCategories, getProducts } from '../services/catalog';
import {
  ArrowRightIcon, AwardIcon, BagIcon, CheckCircleIcon, GemIcon, GiftIcon,
  HeartIcon, PhoneIcon, UserIcon, WhatsAppIcon,
} from '../components/Icons';
import './About.css';

const STORY_POINTS = [
  'Clear product information and pricing',
  'A catalogue managed by the Vihana Vastra team',
  'Helpful product information and online enquiries',
  'Order and delivery status available through your account',
];

const WHY_US = [
  { Icon: AwardIcon, title: 'Quality Products', text: 'Product information and stock availability are shown where provided.' },
  { Icon: GemIcon, title: 'Curated Catalogue', text: 'Browse the products currently available in the Vihana Vastra catalogue.' },
  { Icon: HeartIcon, title: 'Customer First', text: 'Send an enquiry through the website if you need assistance.' },
  { Icon: GiftIcon, title: 'Easy Online Shopping', text: 'Save favourites, manage your cart and place orders online.' },
];

const JOURNEY = [
  { tag: 'The idea', title: 'A simple vision', text: `${BRAND.name} began with one goal: help customers discover products they will love.` },
  { tag: 'Sourcing', title: 'Catalogue updates', text: 'Products and availability are managed through the Vihana Vastra catalogue.' },
  { tag: 'Growing', title: 'A range for everyone', text: 'Our growing catalogue brings together a range of choices for different styles and budgets.' },
  { tag: 'Today', title: 'Easy online ordering', text: 'Browse, add to cart and place your order — you can follow the order status in your account.' },
];

const STEPS = [
  { title: 'Browse & Add', text: 'Explore the collection and add your favourites to your cart.' },
  { title: 'Place Order', text: 'Select a saved delivery address and continue with the payment method currently available.' },
  { title: 'Track Your Order', text: 'Check the latest order status in your account.' },
  { title: 'Shine', text: 'Receive your order and enjoy your purchase.' },
];

const CARE_TIPS = [
  { q: 'Follow the care instructions provided with each product', a: 'Check the product description and care guidance before use.' },
  { q: 'Store products appropriately', a: 'Use suitable storage to help protect your purchase.' },
  { q: 'Keep products clean', a: 'Follow the cleaning instructions recommended for the product.' },
  { q: 'Follow product-specific care guidance', a: 'Avoid harsh cleaners unless the product instructions specifically allow them.' },
];

export default function About() {
  useDocumentTitle('About Us');
  const [openTip, setOpenTip] = useState(0);

  const productCount = getProducts().length;
  const categoryCount = getCategories().length;
  const stats = [
    { value: `${productCount}+`, label: 'Products' },
    { value: String(categoryCount), label: 'Categories' },
    { value: 'Customer login', label: 'Account access' },
    { value: 'Enquiry form', label: 'Customer support' },
  ];

  return (
    <div className="about-v2">
      {/* Hero */}
      <header className="about-hero">
        <h1>About Us</h1>
        <p>{BRAND.name} — {BRAND.tagline.join(' · ')}</p>
      </header>

      {/* Our story */}
      <section className="about-story container">
        <div className="about-story-text">
          <p className="about-eyebrow">Our story</p>
          <h2>A simpler way to discover your next purchase</h2>
          <p>
            {BRAND.name} is here to help customers discover products for everyday life and special moments.
          </p>
          <p>
            Explore our collection, compare product details and place an order through a simple online shopping experience.
          </p>
          <ul className="about-checks">
            {STORY_POINTS.map((p) => (
              <li key={p}><CheckCircleIcon size={20} /> <span>{p}</span></li>
            ))}
          </ul>
          <div className="about-actions">
            <Link to="/shop" className="btn about-btn">Shop the collection</Link>
            <Link to="/contact" className="btn btn--ghost">Contact us</Link>
          </div>
        </div>

        <div className="about-story-visual">
          <div className="about-logo-card">
            <img src="/vihana-vastra-logo.png" alt={`${BRAND.name} logo`} width="480" height="480" />
          </div>
          <div className="about-float-badge">
            <span className="about-float-icon"><AwardIcon size={22} /></span>
            <span>
              <strong>Handpicked Designs</strong>
              <small>Style you will love</small>
            </span>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="about-stats" aria-label="Vihana Vastra at a glance">
        <div className="container about-stats-grid">
          {stats.map((s) => (
            <div key={s.label} className="about-stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="about-block container">
        <div className="about-head">
          <p className="about-eyebrow">Shop with confidence</p>
          <h2>Here to help</h2>
          <span className="about-rule" />
        </div>
        <div className="about-two">
          <article className="about-card about-card--plain">
            <h3>Clear product information</h3>
            <p>Browse product descriptions, images and available stock before placing your order.</p>
          </article>
          <article className="about-card about-card--plain">
            <h3>Customer support</h3>
            <p>Send an enquiry through our Contact page and our team will follow up using the contact details you provide.</p>
            <Link to="/contact" className="about-google-link">Contact our team <ArrowRightIcon size={16} /></Link>
          </article>
        </div>
      </section>

      {/* Why choose us */}
      <section className="about-block container">
        <div className="about-head">
          <p className="about-eyebrow">What we stand for</p>
          <h2>Why customers choose us</h2>
          <span className="about-rule" />
        </div>
        <div className="about-four">
          {WHY_US.map(({ Icon, title, text }) => (
            <article key={title} className="about-card about-card--center">
              <span className="about-icon-circle"><Icon size={24} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Journey */}
      <section className="about-block container">
        <div className="about-head">
          <p className="about-eyebrow">Our journey</p>
          <h2>From a simple idea to your collection</h2>
          <span className="about-rule" />
        </div>
        <ol className="about-timeline">
          {JOURNEY.map((j) => (
            <li key={j.tag}>
              <span className="about-dot" aria-hidden="true" />
              <p className="about-eyebrow">{j.tag}</p>
              <h3>{j.title}</h3>
              <p>{j.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* More than just a collection banner */}
      <section className="container about-banner-wrap">
        <div className="about-banner">
          <h2>More Than Just a Store</h2>
          <p>We bring style, beauty and elegance to your celebrations — because the best moments are the ones we share.</p>
        </div>
      </section>

      {/* How ordering works */}
      <section className="about-block container">
        <div className="about-head">
          <p className="about-eyebrow">Simple &amp; easy</p>
          <h2>How ordering works</h2>
          <span className="about-rule" />
        </div>
        <div className="about-four">
          {STEPS.map((s, i) => (
            <article key={s.title} className="about-card about-card--step">
              <span className="about-step-no">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        <div className="about-pills">
          <span><BagIcon size={20} /> Wide variety for every budget</span>
          <span><GiftIcon size={20} /> Careful packing &amp; delivery support</span>
          <span><UserIcon size={20} /> Trusted by happy customers</span>
        </div>
      </section>

      {/* CTA */}
      <section className="container about-banner-wrap">
        <div className="about-cta">
          <h2>Make Your Moments Extra Special</h2>
          <p>Have a question or a bulk order in mind? Talk to us anytime.</p>
          <div className="about-cta-actions">
            <Link to="/shop" className="about-cta-btn about-cta-btn--shop">Shop Now <ArrowRightIcon size={18} /></Link>
            {BRAND.whatsapp && (
              <a className="about-cta-btn about-cta-btn--wa" href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={18} /> WhatsApp Us
              </a>
            )}
            {BRAND.phone && (
              <a className="about-cta-btn about-cta-btn--phone" href={`tel:+${BRAND.whatsapp || BRAND.phone.replace(/\D/g, '')}`}>
                <PhoneIcon size={18} /> {BRAND.phone}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Care tips (accordion) */}
      <section className="about-care">
        <div className="container about-care-inner">
          <div className="about-head about-head--light">
            <p className="about-eyebrow">Product care</p>
            <h2>Helpful product care tips</h2>
          </div>
          <div className="about-acc">
            {CARE_TIPS.map((t, i) => {
              const open = openTip === i;
              return (
                <div key={t.q} className={`about-acc-item${open ? ' is-open' : ''}`}>
                  <h3>
                    <button
                      type="button"
                      className="about-acc-btn"
                      aria-expanded={open}
                      aria-controls={`care-tip-${i}`}
                      onClick={() => setOpenTip(open ? -1 : i)}
                    >
                      <CheckCircleIcon size={20} />
                      <span>{t.q}</span>
                      <b aria-hidden="true">{open ? '−' : '+'}</b>
                    </button>
                  </h3>
                  {open && <p id={`care-tip-${i}`} className="about-acc-panel">{t.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}