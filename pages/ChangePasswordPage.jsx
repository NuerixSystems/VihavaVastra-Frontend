import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function ChangePasswordPage() {
  useDocumentTitle('Password settings');
  return (
    <div className="container">
      <section className="section">
        <h1 className="section-title">Password settings</h1>
        <p className="form-hint">Password change is not available in the current Vihana customer API. Please contact the store team if you need help with your account.</p>
        <Link to="/contact" className="btn">Contact support</Link>
      </section>
    </div>
  );
}
