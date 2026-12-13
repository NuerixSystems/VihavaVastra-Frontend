
import { Link } from 'react-router-dom';
import { BRAND } from '../config';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './Legal.css';

const EFFECTIVE_DATE = '13 December 2026';

function LegalPage({ title, children, pageClass = '' }) {
  useDocumentTitle(`${title} | Vihana Vastra`);

  return (
    <main className={`legal-page-wrapper ${pageClass}`}>
      <section className="privacy-hero">
        <div className="privacy-hero-content">
          <p className="privacy-eyebrow">
            VIHANA VASTRA · CUSTOMER INFORMATION
          </p>

          <h1 className="privacy-hero-title">{title}</h1>

          <p className="privacy-updated">
            Effective Date: {EFFECTIVE_DATE}
          </p>
        </div>
      </section>

      <section className="privacy-content-section">
        <div className="privacy-content">
          {children}

          <div className="legal-contact-link">
            <div>
              <h3>Need Help?</h3>
              <p>Have questions about our policies or your order?</p>
            </div>

            <Link to="/contact" className="btn">
              Contact Us
            </Link>
          </div>

          <p className="legal-footer-note">
            © {new Date().getFullYear()} Vihana Vastra. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}

function PolicySection({ number, title, children, className = '' }) {
  return (
    <section className={`privacy-policy__section ${className}`}>
      <h2>
        {number && <span className="legal-section-number">{number}</span>}
        {title}
      </h2>
      {children}
    </section>
  );
}

function ContactDetails({ grievance = false }) {
  return (
    <div className="legal-contact-details">
      <div className="legal-contact-card">
        <span className="legal-contact-label">Business Name</span>
        <strong>Vihana Vastra</strong>
      </div>

      <div className="legal-contact-card">
        <span className="legal-contact-label">Website</span>
        <a href="https://vihanavastra.com/" target="_blank" rel="noreferrer">
          vihanavastra.com
        </a>
      </div>

      <div className="legal-contact-card">
        <span className="legal-contact-label">Instagram</span>
        <strong>[Insert Official Instagram Handle]</strong>
      </div>

      <div className="legal-contact-card">
        <span className="legal-contact-label">Mobile</span>
        <strong>[Insert Business Contact Number]</strong>
      </div>

      <div className="legal-contact-card">
        <span className="legal-contact-label">Business Address</span>
        <strong>[Insert Principal Business Address]</strong>
      </div>

      {grievance && (
        <>
          <div className="legal-contact-card">
            <span className="legal-contact-label">Grievance Officer</span>
            <strong>[Insert Proprietor / Authorised Person Name]</strong>
          </div>

          <div className="legal-contact-card">
            <span className="legal-contact-label">Designation</span>
            <strong>Grievance Officer</strong>
          </div>

          <div className="legal-contact-card">
            <span className="legal-contact-label">Grievance Contact</span>
            <strong>[Insert Business Mobile Number]</strong>
          </div>
        </>
      )}
    </div>
  );
}

/* ================================
   PRIVACY POLICY
================================ */

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy" pageClass="privacy-policy-page">

      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            Welcome to <strong>Vihana Vastra</strong> (
            <a href="https://vihanavastra.com/" target="_blank" rel="noreferrer">
              www.vihanavastra.com
            </a>
            ).
          </p>

          <p>
            Vihana Vastra is a sole-proprietorship business offering
            women's clothing and fashion products, including sarees,
            three-piece suits, co-ord sets, T-shirts and other apparel.
          </p>

          <p>
            We respect your privacy and are committed to handling
            the personal information you share with us responsibly.
            This Privacy Policy explains what information we collect,
            how we use it and when it may be shared.
          </p>
        </div>

        <PolicySection number="01" title="Information We Collect">
          <p>When you browse our website, contact us or place an order, we may collect:</p>

          <ul>
            <li>Your name and mobile number.</li>
            <li>Your delivery address and PIN code.</li>
            <li>Order details and purchase history.</li>
            <li>Payment confirmation and transaction reference details, where applicable.</li>
            <li>Information you voluntarily provide when contacting us or making an enquiry.</li>
            <li>Technical or usage information generated when you use the website, depending on the website features and tools enabled.</li>
          </ul>

          <p>
            We aim to collect information reasonably required to operate
            the website, process orders and provide customer support.
          </p>
        </PolicySection>

        <PolicySection number="02" title="How We Use Your Information">
          <p>We may use customer information to:</p>

          <ul>
            <li>Process, confirm and fulfil orders.</li>
            <li>Arrange packing, dispatch and delivery.</li>
            <li>Contact you about your order or respond to enquiries and complaints.</li>
            <li>Handle eligible cancellations, returns, exchanges and refunds.</li>
            <li>Maintain business, payment and transaction records.</li>
            <li>Operate, maintain and improve the website and customer experience.</li>
            <li>Meet applicable legal and regulatory requirements.</li>
          </ul>

          <p>
            We will not use your contact details for unrelated promotional
            communications unless we have an appropriate legal basis and,
            where required, your consent.
          </p>
        </PolicySection>

        <PolicySection number="03" title="Sharing of Information">
          <p>
            We do not sell or rent customers' personal information.
            We may share relevant information with service providers
            where reasonably necessary to operate the business, including:
          </p>

          <ul>
            <li>Courier and delivery providers, to deliver orders.</li>
            <li>Banks or payment service providers, to verify or reconcile payments where applicable.</li>
            <li>Website hosting, maintenance and technical service providers.</li>
            <li>Government, regulatory or law-enforcement authorities where disclosure is required by law.</li>
          </ul>

          <p>
            We will seek to limit the information shared to what is
            reasonably necessary for the relevant purpose.
          </p>
        </PolicySection>

        <PolicySection number="04" title="Payments">
          <p>
            Payments are currently accepted through UPI. Payment
            verification may involve checking a transaction reference
            or payment confirmation.
          </p>

          <p>
            Vihana Vastra will not ask you to disclose your UPI PIN,
            banking password or OTP. Do not share these credentials
            with anyone claiming to represent Vihana Vastra.
          </p>
        </PolicySection>

        <PolicySection number="05" title="Cookies and Website Information">
          <p>
            The website may use cookies or similar technologies to
            support website functions, remember relevant activity
            or improve the browsing experience.
          </p>

          <p>
            Third-party tools may also collect technical or usage
            information if they are enabled on the website.
          </p>

          <p>
            The specific cookies, analytics tools and tracking
            technologies used by the website should be verified
            against the live website before publication.
          </p>

          <p>
            You may also manage cookies through your browser settings;
            blocking some cookies may affect website functionality.
          </p>
        </PolicySection>

        <PolicySection number="06" title="Information Security">
          <p>
            We take reasonable steps to protect customer information
            against unauthorised access, use, alteration or disclosure.
          </p>

          <p>
            Access should be limited to the proprietor, authorised
            personnel and service providers who need the information
            for legitimate business purposes.
          </p>

          <p>
            No method of electronic storage or transmission can be
            guaranteed to be completely secure.
          </p>
        </PolicySection>

        <PolicySection number="07" title="Retention of Information">
          <p>
            We retain personal information for as long as reasonably
            necessary to fulfil orders, provide customer support,
            maintain business records and meet applicable legal requirements.
          </p>

          <p>
            Information that is no longer required will be deleted
            or securely disposed of, subject to any applicable
            record-retention obligations.
          </p>
        </PolicySection>

        <PolicySection number="08" title="Your Requests and Privacy Rights">
          <p>
            You may contact us to ask about personal information held
            by us, request correction of inaccurate information,
            or request deletion or withdrawal of consent where applicable.
          </p>

          <p>
            We will consider and respond to requests in accordance
            with applicable law. Some information may need to be
            retained where required by law or for legitimate
            business record-keeping.
          </p>
        </PolicySection>

        <PolicySection number="09" title="Third-Party Websites">
          <p>
            Our website may contain links to third-party websites
            or services. Their privacy practices are governed by
            their own policies.
          </p>

          <p>
            We encourage you to review those policies when using
            external websites.
          </p>
        </PolicySection>

        <PolicySection number="10" title="Changes to This Policy">
          <p>
            We may update this Privacy Policy to reflect changes
            in our business, website features or applicable legal
            requirements.
          </p>

          <p>
            The latest version will be published on our website
            with its effective date.
          </p>
        </PolicySection>

        <PolicySection number="11" title="Privacy Contact">
          <p>
            For privacy-related questions or requests, please
            contact Vihana Vastra using the details below:
          </p>

          <ContactDetails />
        </PolicySection>

      </div>
    </LegalPage>
  );
}

/* ================================
   TERMS & CONDITIONS
================================ */

export function Terms() {
  return (
    <LegalPage title="Terms & Conditions" pageClass="terms-page">

      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            Welcome to <strong>Vihana Vastra</strong> (
            <a href="https://vihanavastra.com/" target="_blank" rel="noreferrer">
              www.vihanavastra.com
            </a>
            ).
          </p>

          <p>
            These Terms and Conditions govern your access to and use
            of our website and the purchase of products offered through it.
            By using the website or placing an order, you agree to
            these Terms and Conditions.
          </p>

          <p>
            Vihana Vastra is a sole-proprietorship business operating
            in India and offering women's clothing and fashion products.
          </p>
        </div>

        <PolicySection number="01" title="Products and Product Information">
          <p>
            Our products may include sarees, three-piece suits,
            co-ord sets, T-shirts and other women's apparel.
            We make reasonable efforts to present accurate product
            descriptions, photographs, colours, sizes and other details.
          </p>

          <ul>
            <li>Actual colours may vary slightly due to screen settings, lighting and photography.</li>
            <li>Measurements may have minor variations. Please review any size chart or measurement information provided with the product.</li>
            <li>Product availability depends on the inventory available when an order is placed.</li>
            <li>Not all sizes, colours or designs will be available at all times.</li>
          </ul>

          <p>
            Please review the product description, available options
            and size information before placing an order.
          </p>
        </PolicySection>

        <PolicySection number="02" title="Prices and Additional Charges">
          <p>
            Prices will be displayed on the website. Any applicable
            delivery charges or other additional charges will be
            communicated before the order is placed or confirmed.
          </p>

          <p>
            Prices and availability may change, but changes will
            not alter the price of an order already accepted and confirmed.
            Applicable taxes, if any, will be handled in accordance
            with prevailing law.
          </p>
        </PolicySection>

        <PolicySection number="03" title="Orders and Confirmation">
          <p>
            Orders are subject to product availability and payment
            verification. An order will be treated as confirmed when
            Vihana Vastra has verified the payment and communicated
            confirmation to the customer.
          </p>

          <p>
            We may decline or cancel an order where a product is
            unavailable, a listing contains an evident error,
            payment cannot be verified, or there is a reasonable
            indication of fraud or unauthorised activity.
          </p>

          <p>
            If payment has already been received for an order that
            we cannot fulfil, we will arrange a refund through
            an appropriate method.
          </p>
        </PolicySection>

        <PolicySection number="04" title="Payments">
          <p>
            Payments are currently accepted through UPI.
            Customers must use the payment instructions provided
            by Vihana Vastra and ensure that the payment is made
            for the correct order.
          </p>

          <p>
            A payment screenshot or customer-submitted claim alone
            does not establish receipt of payment. The payment must
            be verified.
          </p>

          <p>
            Never share your UPI PIN, OTP or banking password
            with anyone claiming to represent Vihana Vastra.
          </p>
        </PolicySection>

        <PolicySection number="05" title="Shipping and Delivery">
          <p>
            Orders will be processed and dispatched subject to
            product availability and operational arrangements.
          </p>

          <p>
            Delivery estimates may vary depending on the delivery
            location, courier service and circumstances beyond
            our reasonable control.
          </p>

          <p>
            Customers are responsible for providing accurate delivery
            information, including their name, mobile number,
            complete address and PIN code.
          </p>

          <p>
            Any specific shipping charges or delivery conditions
            applicable to an order will be communicated before
            order confirmation.
          </p>
        </PolicySection>

        <PolicySection number="06" title="Cancellation, Returns, Exchanges and Refunds">
          <p>
            Customers may contact Vihana Vastra regarding order
            cancellation, returns, exchanges or refunds.
            Requests will be handled under the applicable policy
            published on our website and in accordance with
            applicable consumer protection laws.
          </p>

          <p>
            Products that are defective, damaged, incorrect or
            materially different from their description will be
            addressed in accordance with applicable law.
          </p>

          <p>
            Nothing in these Terms and Conditions is intended
            to exclude or restrict any consumer right or remedy
            that cannot legally be excluded.
          </p>

          <p>
            Please refer to our <Link to="/returns">Returns & Refunds Policy</Link>.
            Customers should contact Vihana Vastra before returning
            or sending any product.
          </p>
        </PolicySection>

        <PolicySection number="07" title="Customer Responsibilities">
          <p>Customers agree to:</p>

          <ul>
            <li>Provide accurate contact, payment and delivery information.</li>
            <li>Use the website for lawful purposes.</li>
            <li>Avoid fraudulent orders or payment claims.</li>
            <li>Not interfere with the security or operation of the website.</li>
          </ul>
        </PolicySection>

        <PolicySection number="08" title="Intellectual Property">
          <p>
            The Vihana Vastra name, logo and original website content,
            including product photographs, descriptions and other
            materials, are owned by Vihana Vastra or the relevant
            rights holders.
          </p>

          <p>
            They may not be copied, reproduced or commercially used
            without prior permission, except where permitted by law.
          </p>
        </PolicySection>

        <PolicySection number="09" title="Website Availability">
          <p>
            We make reasonable efforts to keep the website available
            and functioning.
          </p>

          <p>
            Temporary interruptions may occur due to maintenance,
            technical issues, connectivity problems or circumstances
            beyond our control.
          </p>

          <p>
            We may update website features, products and content
            as required.
          </p>
        </PolicySection>

        <PolicySection number="10" title="Liability">
          <p>
            Vihana Vastra will make reasonable efforts to provide
            accurate product information, process orders correctly
            and deliver products as described.
          </p>

          <p>
            To the extent permitted by applicable law, we are not
            responsible for indirect losses arising from circumstances
            beyond our reasonable control.
          </p>

          <p>
            Nothing in this clause limits liability or remedies
            that cannot legally be excluded, including statutory
            consumer rights.
          </p>
        </PolicySection>

        <PolicySection number="11" title="Third-Party Services">
          <p>
            The website may rely on third-party services for hosting,
            technical support, payment-related functions or delivery.
          </p>

          <p>
            Use of those services may also be subject to the
            relevant provider's terms and policies.
          </p>
        </PolicySection>

        <PolicySection number="12" title="Changes to These Terms">
          <p>
            We may update these Terms and Conditions to reflect
            changes in our products, business operations or
            applicable legal requirements.
          </p>

          <p>
            The latest version will be published on our website
            with its effective date. Changes will not retrospectively
            remove rights arising from orders already accepted.
          </p>
        </PolicySection>

        <PolicySection number="13" title="Governing Law and Consumer Remedies">
          <p>
            These Terms and Conditions are governed by the laws of India.
          </p>

          <p>
            Disputes will be addressed in accordance with applicable
            Indian law, including consumer protection legislation.
          </p>

          <p>
            Nothing in this section restricts a consumer from
            approaching a competent consumer commission, authority
            or other forum as permitted by law.
          </p>
        </PolicySection>

        <PolicySection number="14" title="Customer Support and Grievance Contact">
          <p>
            For order-related questions, concerns or complaints,
            customers may contact:
          </p>

          <ContactDetails grievance />

          <div className="legal-grievance-note">
            <strong>Complaint Resolution</strong>
            <p>
              Complaints will be acknowledged and addressed within
              the timelines prescribed by applicable law. Under
              applicable e-commerce grievance requirements,
              complaints are to be acknowledged within 48 hours
              and redressed within one month of receipt.
            </p>
          </div>
        </PolicySection>

      </div>
    </LegalPage>
  );
}

/* ================================
   SHIPPING POLICY
================================ */

export function ShippingPolicy() {
  return (
    <LegalPage title="Shipping Policy" pageClass="shipping-page">

      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            Thank you for shopping with <strong>Vihana Vastra</strong>.
            We aim to process and dispatch your orders as smoothly
            as possible.
          </p>
        </div>

        <PolicySection number="01" title="Order Processing">
          <p>
            Orders are processed subject to product availability
            and successful payment verification.
          </p>

          <p>
            Orders will be prepared for dispatch according to
            our operational arrangements.
          </p>
        </PolicySection>

        <PolicySection number="02" title="Delivery Timelines">
          <p>
            Delivery estimates may vary depending on the delivery
            location, courier service and circumstances beyond
            our reasonable control.
          </p>

          <p>
            Any specific delivery estimate applicable to your
            order will be communicated through the available
            order or customer-support channels.
          </p>
        </PolicySection>

        <PolicySection number="03" title="Shipping Charges">
          <p>
            Any applicable shipping or delivery charges will be
            communicated before order confirmation.
          </p>

          <p>
            Shipping charges are non-refundable, subject to
            applicable consumer protection laws.
          </p>
        </PolicySection>

        <PolicySection number="04" title="Delivery Information">
          <p>
            Customers must provide accurate delivery information,
            including:
          </p>

          <ul>
            <li>Full name.</li>
            <li>Mobile number.</li>
            <li>Complete delivery address.</li>
            <li>City, state and PIN code.</li>
          </ul>
        </PolicySection>

        <PolicySection number="05" title="Courier Delivery">
          <p>
            Once the parcel is handed over to the courier partner,
            delivery is subject to the courier company's terms
            and conditions.
          </p>

          <p>
            Delivery timelines may be affected by courier operations,
            location-specific restrictions or other unforeseen events.
          </p>
        </PolicySection>

        <PolicySection number="06" title="Delivery Issues">
          <p>
            If you experience a delivery issue, please contact
            Vihana Vastra through our Contact page with your
            order details.
          </p>
        </PolicySection>

        <PolicySection title="Need Shipping Assistance?">
          <p>
            Our team can help with order-related delivery enquiries.
          </p>

          <Link to="/contact" className="legal-inline-link">
            Contact Vihana Vastra
          </Link>
        </PolicySection>

      </div>
    </LegalPage>
  );
}

/* ================================
   RETURNS & REFUNDS
================================ */

export function ReturnPolicy() {
  return (
    <LegalPage title="Returns & Refunds" pageClass="returns-page">

      <div className="privacy-policy">

        <div className="privacy-policy__intro">
          <p>
            At <strong>Vihana Vastra</strong>, we carefully check
            products before dispatch. Please review our return
            and exchange information before placing an order.
          </p>
        </div>

        <PolicySection number="01" title="General Return Policy">
          <p>
            Return, cancellation and exchange requests are handled
            under the applicable policy published by Vihana Vastra
            and in accordance with applicable consumer protection laws.
          </p>

          <p>
            Please contact Vihana Vastra before returning or
            sending any product.
          </p>
        </PolicySection>

        <PolicySection number="02" title="Damaged or Defective Products">
          <p>
            Products received in a damaged, defective, incorrect
            or materially different condition will be addressed
            in accordance with applicable law.
          </p>

          <p>
            Please contact our customer-support team promptly
            and provide your order details and available supporting
            evidence.
          </p>
        </PolicySection>

        <PolicySection number="03" title="Exchange Requests">
          <p>
            Exchange requests are subject to product verification,
            availability and the applicable policy.
          </p>

          <p>
            Please do not dispatch a product back without
            contacting Vihana Vastra first.
          </p>
        </PolicySection>

        <PolicySection number="04" title="Refunds">
          <p>
            Where a refund is applicable, it will be handled
            through an appropriate payment method in accordance
            with the applicable policy and law.
          </p>

          <p>
            If an order cannot be fulfilled after payment has
            been received, an appropriate refund will be arranged.
          </p>
        </PolicySection>

        <PolicySection number="05" title="Order Cancellation">
          <p>
            Customers may contact Vihana Vastra regarding
            cancellation requests.
          </p>

          <p>
            Cancellation requests will be reviewed based on
            the order status and applicable policy.
          </p>
        </PolicySection>

        <PolicySection number="06" title="How to Contact Us">
          <p>
            For any return, exchange, damaged-product or
            refund-related enquiry, please contact our team
            with your order details.
          </p>

          <Link to="/contact" className="legal-inline-link">
            Contact Customer Support
          </Link>
        </PolicySection>

        <div className="legal-grievance-note">
          <strong>Important Customer Information</strong>
          <p>
            Nothing in this policy is intended to exclude
            or restrict consumer rights or remedies that
            cannot legally be excluded under applicable law.
          </p>
        </div>

      </div>
    </LegalPage>
  );
}
