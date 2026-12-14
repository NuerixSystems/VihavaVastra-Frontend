import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function EnquiryPage() {
  useDocumentTitle('My Enquiries');
  return (
    <div className="container">
      <section className="section">
        <h1 className="section-title">My Enquiries</h1>
        <p className="form-hint">You can submit an enquiry to Vihana Vastra, and it will be saved for the store team. The current Vihana customer API does not provide a customer enquiry-history endpoint, so submitted enquiries are not listed here yet.</p>
        <Link to="/contact" className="btn">Send an enquiry</Link>
      </section>
    </div>
  );
}
