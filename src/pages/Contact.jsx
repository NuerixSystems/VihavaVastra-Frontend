import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import QuantityStepper from '../components/QuantityStepper';
import SafeImage from '../components/SafeImage';
import { BRAND } from '../config';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { submitEnquiry } from '../services/enquiries';
import { getProductBySlug } from '../services/catalog';
import { normalizeIndianMobile } from '../utils/checkout';
import { formatPrice } from '../utils/format';
import './CartPage.css';
import './Checkout.css';
import './Contact.css';

const INSTAGRAM_GRADIENT_ID = 'instagram-gradient';
const INSTAGRAM_HANDLE = BRAND.instagramHandle || '';
const INSTAGRAM_URL = BRAND.instagramUrl || '';

// --- Icons ------------------------------------------------------------------

function WhatsAppIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.08.9.92-3-.2-.31a8.2 8.2 0 1 1 6.86 3.74Z" fill="#FFFFFF" />
      <path d="M16.54 13.95c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-3.3-2.88c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.42-.06-.12-.56-1.35-.76-1.85-.2-.48-.4-.42-.56-.42h-.47c-.16 0-.43.06-.65.3-.23.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.73 2.64 4.2 3.7 1.56.67 2.17.73 2.95.62.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.23-.16-.48-.28Z" fill="#FFFFFF" />
    </svg>
  );
}

function PhoneIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

function InstagramIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={INSTAGRAM_GRADIENT_ID} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="25%" stopColor="#FA7E1E" />
          <stop offset="50%" stopColor="#D62976" />
          <stop offset="75%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke={`url(#${INSTAGRAM_GRADIENT_ID})`} strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke={`url(#${INSTAGRAM_GRADIENT_ID})`} strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill={`url(#${INSTAGRAM_GRADIENT_ID})`} />
    </svg>
  );
}

function EyeIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function ContactChannels() {
  const channels = [];
  if (BRAND.whatsapp) channels.push(<li key="whatsapp"><a className="contact-card contact-card--whatsapp" href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /><span><strong>WhatsApp</strong><small>{BRAND.phone || 'Chat with our team'}</small></span></a></li>);
  if (BRAND.phone) channels.push(<li key="phone"><a className="contact-card contact-card--call" href={`tel:${BRAND.phone}`}><PhoneIcon /><span><strong>Call us</strong><small>{BRAND.phone}</small></span></a></li>);
  if (BRAND.instagramUrl) channels.push(<li key="instagram"><a className="contact-card contact-card--instagram" href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer"><InstagramIcon /><span><strong>Instagram</strong><small>{BRAND.instagramHandle}</small></span></a></li>);
  return channels.length ? <ul className="contact-channels">{channels}</ul> : null;
}

function ProductEnquiry({ product, designId, qty }) {
  const [form, setForm] = useState({ name: '', phone: '', whatsapp: '', email: '', address: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [enquiryId, setEnquiryId] = useState(null);

  const design = designId ? product.designs?.find((d) => d.id === designId) : null;
  const total = (product?.price || 0) * (Number(qty) || 1);

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = 'Enter your name.';
    if (!form.phone.trim()) found.phone = 'Enter your mobile number.';
    else if (!normalizeIndianMobile(form.phone)) found.phone = 'Enter a valid 10-digit mobile number.';
    if (form.whatsapp.trim() && !normalizeIndianMobile(form.whatsapp)) found.whatsapp = 'Enter a valid 10-digit number.';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) found.email = 'Enter a valid email.';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const enquiry = await submitEnquiry({
        customer: {
          name: form.name.trim(),
          phone: normalizeIndianMobile(form.phone),
          whatsapp: form.whatsapp ? normalizeIndianMobile(form.whatsapp) : '',
          email: form.email.trim(),
          address: form.address.trim(),
          message: form.message.trim(),
        },
        items: [{ productId: product.slug, productName: product.name, qty: Number(qty) || 1 }],
      });
      setEnquiryId(enquiry.id);
      setShowSuccess(true);
      setForm({ name: '', phone: '', whatsapp: '', email: '', address: '', message: '' });
    } catch (err) {
      setErrors({ submit: err.message || 'Could not send your enquiry.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="cart-layout">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <h2>Your enquiry</h2>
          <p className="contact-intro">So the shop can call you back and confirm.</p>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="e-name">Your name <span aria-hidden>*</span></label>
              <input id="e-name" value={form.name} aria-invalid={errors.name ? 'true' : undefined} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
            <div className="field">
              <label htmlFor="e-phone">Mobile number <span aria-hidden>*</span></label>
              <input id="e-phone" type="tel" inputMode="tel" value={form.phone} aria-invalid={errors.phone ? 'true' : undefined} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" />
              {errors.phone && <p className="field-error">{errors.phone}</p>}
            </div>
            <div className="field">
              <label htmlFor="e-wa">WhatsApp number</label>
              <input id="e-wa" type="tel" inputMode="tel" value={form.whatsapp} aria-invalid={errors.whatsapp ? 'true' : undefined} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
              <small className="muted">Only if different from your mobile.</small>
              {errors.whatsapp && <p className="field-error">{errors.whatsapp}</p>}
            </div>
            <div className="field">
              <label htmlFor="e-email">Email (optional)</label>
              <input id="e-email" type="email" value={form.email} aria-invalid={errors.email ? 'true' : undefined} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>
            <div className="field field--wide">
              <label htmlFor="e-addr">Delivery address (optional)</label>
              <textarea id="e-addr" rows="3" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="field field--wide">
              <label htmlFor="e-msg">Message (optional)</label>
              <textarea id="e-msg" rows="3" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
          </div>
          {errors.submit && <p className="field-error" role="alert">{errors.submit}</p>}
          <button type="submit" className="btn checkout-submit" disabled={submitting}>
            {submitting ? 'Sending your enquiry…' : 'Submit Enquiry'}
          </button>
        </form>
        <aside className="summary" aria-label="Enquiry summary">
          <h2>Enquiry summary</h2>
          <ul className="contact-items">
            <li>
              <SafeImage src={product.image} alt="" label={product.name} />
              <div className="contact-item-body">
                <Link to={`/product/${product.slug}`} className="cart-page-name">{product.name}</Link>
                {design && <small className="muted">Design: {design.label}</small>}
                <small className="muted">× {qty}</small>
              </div>
              <div className="contact-item-side"><strong>{formatPrice(total)}</strong></div>
            </li>
          </ul>
          <p className="summary-row summary-total"><span>Estimated value</span><strong>{formatPrice(total)}</strong></p>
          <Link to="/enquiry" className="btn btn--ghost">Your Enquiry List</Link>
          <Link to="/shop" className="text-link summary-continue">Continue shopping</Link>
        </aside>
      </div>
      {showSuccess && (
        <div className="enquiry-success-modal" role="dialog" aria-modal="true" onClick={() => setShowSuccess(false)}>
          <div className="enquiry-success-box" onClick={(e) => e.stopPropagation()}>
            <div className="enquiry-success-icon">✅</div>
            <h3>Enquiry Submitted Successfully!</h3>
            <p>We received your enquiry for <strong>{product.name}</strong>.</p>
            <p className="muted">Our team will contact you using the details you provided.</p>
            {enquiryId && <p className="muted">Enquiry #{enquiryId}</p>}
            <button type="button" className="btn" onClick={() => setShowSuccess(false)}>OK</button>
          </div>
        </div>
      )}
    </>
  );
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchParams] = useSearchParams();
  const enquirySlug = searchParams.get('enquiry');
  const designId = searchParams.get('design');
  const enquiryQty = searchParams.get('qty') || '1';
  const enquiryProduct = useMemo(() => (enquirySlug ? getProductBySlug(enquirySlug) : null), [enquirySlug]);
  useDocumentTitle(enquiryProduct ? 'Product Enquiry' : 'Contact Us');

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setError(''); setSuccess('');
    if (!form.email.trim() && !form.phone.trim()) {
      setError('Please provide an email address or phone number.');
      setBusy(false);
      return;
    }
    try {
      const result = await submitEnquiry(form);
      setSuccess(`Your enquiry was submitted successfully${result?.id ? ` (Reference #${result.id})` : ''}. Our team will contact you using the details provided.`);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) { setError(err.message || 'Could not submit your enquiry. Please try again.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="container">
      <section className="section">
        {enquiryProduct ? (
          <>
            <div className="section-head"><h1 className="section-title">Product enquiry</h1></div>
            <p className="contact-intro">Send us your question about {enquiryProduct.name}.</p>
            <ProductEnquiry product={enquiryProduct} designId={designId} qty={enquiryQty} />
          </>
        ) : (
          <>
            <div className="section-head"><h1 className="section-title">Contact Vihana Vastra</h1></div>
            <p className="contact-intro">Have a question about a product or order? Send us a message and our team will get back to you.</p>
            <form className="checkout-form contact-enquiry-form" onSubmit={submit}>
              <div className="field-grid">
                <label className="field">Full name<input required minLength="2" value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} /></label>
                <label className="field">Phone<input type="tel" value={form.phone} onChange={(e) => setForm((v) => ({ ...v, phone: e.target.value }))} /></label>
                <label className="field">Email<input type="email" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} /></label>
                <label className="field">Subject<input value={form.subject} onChange={(e) => setForm((v) => ({ ...v, subject: e.target.value }))} /></label>
                <label className="field field--wide">Message<textarea required minLength="5" rows="5" value={form.message} onChange={(e) => setForm((v) => ({ ...v, message: e.target.value }))} /></label>
              </div>
              {error && <p className="checkout-error" role="alert">{error}</p>}
              {success && <p className="form-hint" role="status">{success}</p>}
              <button className="btn" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit enquiry'}</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
