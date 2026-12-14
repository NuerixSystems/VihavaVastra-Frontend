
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

// --------------------------------------------------
// PRIVACY POLICY
// --------------------------------------------------

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            At <strong>{BRAND.name}</strong>, your privacy is important
            to us. We are committed to protecting your personal
            information and ensuring a safe shopping experience.
          </p>

          <p>
            This Privacy Policy explains how we collect, use,
            store and protect your information when you visit
            our website or purchase products from us.
          </p>

          <p>
            <strong>Last Updated:</strong> 14 December 2026
          </p>
        </div>

        <div className="privacy-policy__sections">

          <section className="privacy-policy__section">
            <h2>01. Information We Collect</h2>

            <p>
              When you browse our website, create an account,
              submit an enquiry or place an order, we may collect
              the following information:
            </p>

            <ul>
              <li>
                <strong>Personal Information:</strong> Name,
                email address and phone number.
              </li>

              <li>
                <strong>Delivery Information:</strong> Shipping
                address, city, state and pincode.
              </li>

              <li>
                <strong>Order Information:</strong> Products
                purchased, quantities, order details and
                purchase history.
              </li>

              <li>
                <strong>Payment Information:</strong> Payment
                method, transaction reference number (UTR)
                and payment confirmation details, where applicable.
              </li>

              <li>
                <strong>Account Information:</strong> Information
                required to manage your customer account and
                provide website services.
              </li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>02. How We Use Your Information</h2>

            <p>
              We use the information collected for the following
              purposes:
            </p>

            <ul>
              <li>To create and manage customer accounts.</li>
              <li>To process, confirm and manage orders.</li>
              <li>To arrange shipping and deliver products.</li>
              <li>To send order confirmations and delivery updates.</li>
              <li>To verify payments and transaction references.</li>
              <li>To respond to customer enquiries and support requests.</li>
              <li>To improve our website and shopping experience.</li>
              <li>To maintain website security and prevent fraudulent activities.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>03. Payments & UPI Information</h2>

            <p>
              {BRAND.name} may support UPI-based payment methods.
              Payments are made using your selected UPI application
              or supported payment service.
            </p>

            <p>
              Where required, we may collect your UPI transaction
              reference (UTR) number to verify and confirm your payment.
            </p>

            <ul>
              <li>
                We do not ask customers to share their UPI PIN or
                banking passwords.
              </li>

              <li>
                Never share your OTP, UPI PIN, card PIN or banking
                password with anyone.
              </li>

              <li>
                Payment processing may be subject to the terms
                and privacy policies of the payment service you use.
              </li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>04. Order Processing & CRM Services</h2>

            <p>
              Our website connects to a customer and order
              management system powered by Nuerix CRM to support
              our storefront operations.
            </p>

            <p>
              Information submitted through our website may be
              processed through this system for:
            </p>

            <ul>
              <li>Customer account management.</li>
              <li>Product catalogue management.</li>
              <li>Order processing and tracking.</li>
              <li>Customer enquiries and support.</li>
              <li>Related store management activities.</li>
            </ul>

            <p>
              Such information is used only for legitimate
              business and service-related purposes.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>05. Cookies & Website Usage</h2>

            <p>
              Our website may use cookies or similar technologies
              to support essential website functionality,
              remember preferences and improve your browsing
              experience.
            </p>

            <p>
              You can manage or disable cookies through your
              browser settings. However, disabling certain
              cookies may affect some website features.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>06. Sharing of Information</h2>

            <p>
              We do not sell your personal information to third
              parties.
            </p>

            <p>
              We may share necessary information with trusted
              service providers when required to operate our
              business and fulfil your orders, including:
            </p>

            <ul>
              <li>Courier and delivery partners.</li>
              <li>Payment service providers.</li>
              <li>Website hosting and technology providers.</li>
              <li>CRM and order management service providers.</li>
              <li>Government authorities when legally required.</li>
            </ul>

            <p>
              Information is shared only to the extent reasonably
              necessary for the relevant purpose.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>07. Data Security</h2>

            <p>
              We take reasonable measures to protect your
              personal information against unauthorized access,
              misuse, alteration or disclosure.
            </p>

            <p>
              However, no online platform or electronic
              transmission method can be guaranteed to be
              completely secure.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>08. Data Retention</h2>

            <p>
              We retain personal information only for as long
              as reasonably necessary to process orders,
              provide customer support, maintain business
              records, resolve disputes and comply with
              applicable legal requirements.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>09. Your Privacy Rights</h2>

            <p>
              You may contact us to request assistance with
              your personal information, including:
            </p>

            <ul>
              <li>Requesting information about your personal data.</li>
              <li>Requesting correction of inaccurate information.</li>
              <li>Requesting deletion of personal information, where applicable.</li>
              <li>Asking questions about how your information is used.</li>
            </ul>

            <p>
              We may need to verify your identity before
              processing certain requests. Requests are subject
              to applicable legal and record-retention requirements.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>10. Third-Party Links</h2>

            <p>
              Our website may contain links to third-party
              platforms, including Instagram and other external
              websites.
            </p>

            <p>
              When you visit these platforms, their own privacy
              policies and terms apply. We are not responsible
              for the privacy practices of external websites.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>11. Children's Privacy</h2>

            <p>
              Our website is intended for general shopping use
              and is not specifically designed to collect
              personal information from children.
            </p>

            <p>
              If we become aware that personal information has
              been submitted by a child without appropriate
              consent, we will take reasonable steps to address
              the matter in accordance with applicable laws.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>12. Changes to This Privacy Policy</h2>

            <p>
              We may update this Privacy Policy from time to time
              to reflect changes in our website, services or
              applicable legal requirements.
            </p>

            <p>
              Any updates will be published on this page along
              with the revised last updated date.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>13. Contact Us</h2>

            <p>
              If you have questions, concerns or requests
              regarding this Privacy Policy, please contact us:
            </p>

            <ul>
              <li>
                <strong>Business Name:</strong> {BRAND.name}
              </li>

              <li>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${BRAND.email}`}>
                  {BRAND.email}
                </a>
              </li>

              <li>
                <strong>Phone:</strong>{' '}
                <a href={`tel:${BRAND.phone}`}>
                  +91 {BRAND.phone}
                </a>
              </li>

              <li>
                <strong>WhatsApp:</strong>{' '}
                <a
                  href={`https://wa.me/91${BRAND.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  +91 {BRAND.whatsapp}
                </a>
              </li>

              {BRAND.instagramUrl && (
                <li>
                  <strong>Instagram:</strong>{' '}
                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {BRAND.instagramHandle || 'Visit Our Instagram'}
                  </a>
                </li>
              )}
            </ul>
          </section>

          <section className="privacy-policy__section legal-commitment">
            <h2>Our Commitment to Your Privacy</h2>

            <p>
              At <strong>{BRAND.name}</strong>, we respect your
              privacy and are committed to handling your
              information responsibly.
            </p>

            <p className="legal-thank-you">
              Thank you for trusting {BRAND.name}!
              <span> ♥</span>
            </p>
          </section>

        </div>
      </div>
    </LegalPage>
  );
}

// --------------------------------------------------
// TERMS & CONDITIONS
// --------------------------------------------------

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
            acknowledge and agree to the following terms,
            subject to applicable laws.
          </p>
        </div>

        <div className="privacy-policy__sections">

          <section className="privacy-policy__section">
            <h2>01. No Return / No Exchange Policy</h2>

            <p>
              Vihana Vastra generally follows a
              <strong> NO RETURN – NO EXCHANGE </strong>
              policy, except for verified damaged or defective
              products and any rights available to customers
              under applicable consumer protection laws.
            </p>

            <ul>
              <li>Returns are not accepted for colour preferences.</li>
              <li>Returns are not accepted for change of mind.</li>
              <li>Personal preferences are not considered valid reasons for returns or exchanges.</li>
              <li>Customers are requested to carefully check product details, sizes, fabric descriptions and measurements before placing an order.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>02. Damaged or Defective Products</h2>

            <p>
              If a product is received in a damaged or defective
              condition, please contact our support team with
              the required proof.
            </p>

            <p>
              A <strong>FULL AND CONTINUOUS UNBOXING VIDEO</strong>
              is requested to help us verify the issue.
            </p>

            <ul>
              <li>The video should be recorded before opening the courier package.</li>
              <li>The unopened parcel and shipping label should be clearly visible.</li>
              <li>The complete package opening process should be recorded in one continuous shot.</li>
              <li>The video should not contain cuts, pauses or editing.</li>
              <li>Any damage or missing items should be clearly visible.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>03. Damage Complaint Time Limit</h2>

            <p>
              Any complaint regarding damaged products or missing
              items should be reported within
              <strong> 24 hours of delivery.</strong>
            </p>

            <ul>
              <li>Complaints should include a valid, uninterrupted unboxing video.</li>
              <li>Our team will review the submitted proof and verify the issue.</li>
              <li>Resolution will be handled in accordance with applicable consumer protection laws.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>04. Product Care & Variations</h2>

            <ul>
              <li>Slight colour variations may occur due to lighting, photography and individual screen settings.</li>
              <li>Minor variations in handloom, woven and handcrafted products are natural characteristics.</li>
              <li>Such natural variations alone are not considered product defects.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>05. Shipping & Delivery</h2>

            <ul>
              <li>Shipping charges are non-refundable except where required by applicable law or our approved resolution.</li>
              <li>Delivery timelines may vary depending on the courier service and delivery location.</li>
              <li>Once the parcel is handed over to the courier partner, delivery is subject to the courier company's processes.</li>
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
              At <strong>VIHANA VASTRA</strong>, customer
              satisfaction is important to us. We carefully
              check our products before dispatch to ensure
              they meet our quality standards.
            </p>

            <p>
              We request our customers to follow the above
              guidelines for a smooth shopping experience.
            </p>

            <p>
              By placing an order with Vihana Vastra, you
              acknowledge these Terms & Conditions, subject
              to applicable laws.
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

// --------------------------------------------------
// SHIPPING POLICY
// --------------------------------------------------

export function ShippingPolicy() {
  return (
    <LegalPage title="Shipping Policy">
      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            At <strong>{BRAND.name}</strong>, we aim to deliver
            your orders safely and efficiently.
          </p>
        </div>

        <div className="privacy-policy__sections">

          <section className="privacy-policy__section">
            <h2>01. Order Processing</h2>

            <p>
              Orders are processed after successful payment
              confirmation. Processing time may vary depending
              on product availability and order volume.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>02. Shipping & Delivery</h2>

            <p>
              Orders are shipped using available courier
              and delivery partners.
            </p>

            <p>
              Delivery timelines may vary depending on the
              destination, courier service and other
              circumstances.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>03. Shipping Charges</h2>

            <p>
              Applicable shipping charges, if any, will be
              displayed during checkout before the order
              is completed.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>04. Delivery Address</h2>

            <p>
              Customers are responsible for providing a
              complete and accurate delivery address,
              phone number and pincode.
            </p>

            <p>
              Please contact us as soon as possible if
              you notice an error in your delivery details.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>05. Delivery Delays</h2>

            <p>
              Delivery may be delayed due to courier
              operations, weather conditions, public
              holidays or other circumstances beyond
              our control.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>06. Shipping Support</h2>

            <p>
              For questions regarding your order or
              delivery, please contact our support team.
            </p>

            <p>
              Email: {BRAND.email}
            </p>

            <p>
              Phone: +91 {BRAND.phone}
            </p>
          </section>

        </div>
      </div>
    </LegalPage>
  );
}

// --------------------------------------------------
// RETURN & REFUND POLICY
// --------------------------------------------------

export function ReturnPolicy() {
  return (
    <LegalPage title="Returns & Refunds">
      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            At <strong>{BRAND.name}</strong>, we carefully
            check products before dispatch to maintain
            our quality standards.
          </p>
        </div>

        <div className="privacy-policy__sections">

          <section className="privacy-policy__section">
            <h2>01. Return & Exchange Policy</h2>

            <p>
              Vihana Vastra generally follows a
              <strong> NO RETURN – NO EXCHANGE </strong>
              policy, except for verified damaged or defective
              products and rights available under applicable
              consumer protection laws.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>02. Damaged or Defective Products</h2>

            <p>
              If you receive a damaged or defective product,
              please contact our support team with a
              complete and continuous unboxing video.
            </p>

            <ul>
              <li>The unopened parcel and shipping label should be visible.</li>
              <li>The complete opening process should be recorded without cuts or editing.</li>
              <li>The damage or missing item should be clearly visible.</li>
            </ul>
          </section>

          <section className="privacy-policy__section">
            <h2>03. Reporting Time Limit</h2>

            <p>
              Damaged product or missing item complaints
              should be reported within
              <strong> 24 hours of delivery.</strong>
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>04. Refunds</h2>

            <p>
              Refunds, replacements or other resolutions
              for verified issues will be reviewed and
              handled in accordance with applicable
              consumer protection laws and the circumstances
              of the order.
            </p>
          </section>

          <section className="privacy-policy__section">
            <h2>05. Contact Us</h2>

            <p>
              For return, exchange or refund-related
              enquiries, please contact:
            </p>

            <ul>
              <li>Email: {BRAND.email}</li>
              <li>Phone: +91 {BRAND.phone}</li>
            </ul>
          </section>

        </div>
      </div>
    </LegalPage>
  );
}
