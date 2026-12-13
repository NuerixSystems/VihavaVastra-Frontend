
import { Link } from 'react-router-dom';
import { BRAND } from '../config';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './Legal.css';

function LegalPage({ title, children, pageClass = '' }) {
  useDocumentTitle(title);

  return (
    <main className={`legal-page-wrapper ${pageClass}`}>
      <section className="privacy-hero">
        <div className="privacy-hero-content">
          <p className="privacy-eyebrow">
            VIHANA VASTRA · CUSTOMER INFORMATION
          </p>
          <h1 className="privacy-hero-title">{title}</h1>
          <p className="privacy-updated">
            Please read our policies carefully before placing your order.
          </p>
        </div>
      </section>

      <section className="privacy-content-section">
        <div className="privacy-content">
          {children}

          <div className="legal-contact-link">
            <p>Have questions about our policies?</p>
            <Link to="/contact" className="btn">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <div className="privacy-policy">
        <section className="privacy-policy__section">
          <h2>Information Collected</h2>
          <p>
            When you create an account, submit an enquiry or place an order,
            we may collect details such as your name, email address,
            phone number and delivery address.
          </p>
        </section>

        <section className="privacy-policy__section">
          <h2>How We Use Your Information</h2>
          <p>
            Customer information is used to manage accounts, process orders,
            arrange deliveries and provide customer support.
          </p>
        </section>

        <section className="privacy-policy__section">
          <h2>Payments</h2>
          <p>
            Never share your UPI PIN, banking password, card PIN or OTP
            with anyone. Payment information is handled through the
            configured payment process.
          </p>
        </section>

        <section className="privacy-policy__section">
          <h2>Service Providers</h2>
          <p>
            Our storefront connects to Nuerix CRM for customer accounts,
            catalogue, orders and enquiries.
          </p>
        </section>

        <section className="privacy-policy__section">
          <h2>Privacy Contact</h2>
          <p>
            Email: {BRAND.email || 'Please contact our store team'}
          </p>
        </section>
      </div>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Terms & Conditions" pageClass="terms-page">

      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            Welcome to <strong>VIHANA VASTRA</strong>.
            Please read our Terms & Conditions carefully before
            placing an order through our website.
          </p>
          <p>
            By purchasing products from Vihana Vastra, you
            acknowledge and agree to the following terms.
          </p>
        </div>

        <div className="privacy-policy__sections">

          <section className="privacy-policy__section">
            <h2>01. No Return / No Exchange Policy</h2>

            <p>
              All products sold by Vihana Vastra are covered
              under our <strong>NO RETURN – NO EXCHANGE</strong> policy.
            </p>

            <ul>
              <li>Returns and exchanges are not accepted for colour preferences.</li>
              <li>Returns are not accepted for size issues or change of mind.</li>
              <li>Personal preferences are not considered valid reasons for returns or exchanges.</li>
              <li>Customers are requested to carefully check product details, sizes, fabric descriptions and measurements before placing an order.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>02. Damaged or Defective Products</h2>

            <p>
              Exchanges will be considered only if a product is
              received in a damaged or defective condition.
            </p>

            <p>
              Customers must provide a <strong>FULL AND CONTINUOUS
              UNBOXING VIDEO</strong> as proof.
            </p>

            <ul>
              <li>The video must be recorded before opening the courier package.</li>
              <li>The unopened parcel and shipping label must be clearly visible.</li>
              <li>The complete package opening process must be recorded in one continuous shot.</li>
              <li>The video must not contain cuts, pauses, editing or interruptions.</li>
              <li>Any damage or missing items must be clearly visible in the video.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>03. Damage Complaint Time Limit</h2>

            <p>
              Any complaint regarding damaged products or missing
              items must be reported within <strong>24 hours of delivery.</strong>
            </p>

            <ul>
              <li>Complaints must include a valid, uninterrupted unboxing video.</li>
              <li>Complaints without the required video proof will not be eligible for exchange consideration under this policy.</li>
              <li>Our team will review the submitted video and verify the issue before approving an exchange.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>04. Product Care & Variations</h2>

            <ul>
              <li>Slight colour variations may occur due to lighting, photography and individual screen settings.</li>
              <li>Minor variations in handloom, woven and handcrafted products are natural characteristics.</li>
              <li>Such natural variations are not considered product defects.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>05. Shipping & Delivery</h2>

            <ul>
              <li>Shipping charges are non-refundable.</li>
              <li>Delivery timelines may vary depending on the courier service and delivery location.</li>
              <li>Once the parcel is handed over to the courier partner, delivery is subject to the courier company's terms and conditions.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>06. Order Confirmation</h2>

            <ul>
              <li>Orders are confirmed only after successful payment.</li>
              <li>Customers must verify their delivery address and contact number before confirming the purchase.</li>
              <li>Please review all order details carefully before completing your purchase.</li>
            </ul>
          </section>

          <section className="privacy-policy__section legal-commitment">
            <h2>Our Commitment</h2>

            <p>
              At <strong>VIHANA VASTRA</strong>, customer satisfaction
              is important to us. We carefully check our products
              before dispatch to ensure they meet our quality standards.
            </p>

            <p>
              We request our customers to cooperate by following
              the above guidelines for a smooth shopping experience.
            </p>

            <p>
              By placing an order with Vihana Vastra, you acknowledge
              and agree to these Terms & Conditions.
            </p>

            <p className="legal-thank-you">
              Thank you for shopping with Vihana Vastra!
              <span> ♥</span>
            </p>
          </section>

        </div>
      </div>
    </LegalPage>
  );
}

export function ShippingPolicy() {
  return (
    <LegalPage title="Shipping Policy">
      <div className="privacy-policy">
        <section className="privacy-policy__section">
          <h2>Shipping & Delivery</h2>
          <p>
            Delivery timelines, shipping charges and courier details
            should be confirmed by Vihana Vastra before publication.
          </p>
        </section>
      </div>
    </LegalPage>
  );
}

export function ReturnPolicy() {
  return (
    <LegalPage title="Returns & Refunds">
      <div className="privacy-policy">
        <section className="privacy-policy__section">
          <h2>Return & Exchange Policy</h2>
          <p>
            Vihana Vastra follows a No Return – No Exchange policy,
            except for verified damaged or defective products as
            described in our Terms & Conditions.
          </p>
          <p>
            Please refer to our Terms & Conditions for complete details.
          </p>
        </section>
      </div>
    </LegalPage>
  );
}
