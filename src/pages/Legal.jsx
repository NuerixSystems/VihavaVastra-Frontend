import { Link } from 'react-router-dom';
import { BRAND } from '../config';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './Legal.css';

function LegalPage({ title, children }) {
  useDocumentTitle(title);
  return (
    <div className="container">
      <section className="section legal-page">
        <p className="eyebrow">Vihana Vastra · Customer information</p>
        <h1 className="section-title">{title}</h1>
        <p className="draft-notice"><strong>Draft — not yet approved.</strong> The store owner must provide and approve the final policy details before this page is published for customers.</p>
        {children}
        <p><Link to="/contact" className="btn">Contact us</Link></p>
      </section>
    </div>
  );
}

export function Privacy() {
  return <LegalPage title="Privacy Policy">
    <h2>Information collected</h2>
    <p>When you create an account, submit an enquiry or place an order, the website may collect the details you provide, such as your name, email address, phone number and delivery address.</p>
    <h2>How information is used</h2>
    <p>Customer details are used to operate account, cart, order, delivery and customer-support features. The final purposes, retention periods and customer rights must be confirmed by the store owner.</p>
    <h2>Payments</h2>
    <p>Never share your UPI PIN, banking password, card PIN or one-time password with the store or through this website. Payment configuration and the final payment-provider disclosures must be supplied by the store owner.</p>
    <h2>Service providers and contact</h2>
    <p>The storefront connects to Nuerix CRM for customer accounts, catalogue, orders and enquiries. The store owner must confirm all other service providers and the official privacy contact before launch.</p>
    <p>Official privacy contact: <strong>{BRAND.email || 'To be provided by the store owner'}</strong></p>
  </LegalPage>;
}

export function Terms() {
  return <LegalPage title="Terms & Conditions">
    <h2>Website use</h2>
    <p>These terms are a draft. The store owner must confirm the business identity, product descriptions, pricing, order acceptance, cancellation, payment, liability and dispute-resolution terms before launch.</p>
    <h2>Orders and pricing</h2>
    <p>Product availability and prices shown on the website may change. An order is subject to the store's final confirmation and the approved terms.</p>
    <h2>Questions</h2>
    <p>For questions about an order or these draft terms, use the <Link to="/contact">Contact page</Link>.</p>
  </LegalPage>;
}

export function ShippingPolicy() {
  return <LegalPage title="Shipping Policy">
    <h2>Delivery details pending</h2>
    <p>Shipping locations, delivery charges, estimated delivery timelines, courier partners, tracking arrangements and failed-delivery rules have not yet been supplied for Vihana Vastra.</p>
    <p>This page must be updated with the store's actual shipping policy before accepting live orders.</p>
  </LegalPage>;
}

export function ReturnPolicy() {
  return <LegalPage title="Returns & Refunds">
    <h2>Return and refund details pending</h2>
    <p>Return eligibility, reporting windows, product-condition requirements, exchange rules, refund methods and processing timelines must be provided and approved by the Vihana Vastra owner.</p>
    <p>This draft is not a promise that returns or refunds are currently available. Please confirm the final policy before launch.</p>
  </LegalPage>;
}
