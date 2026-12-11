import { useCallback, useEffect, useState } from 'react';
import { CRM } from '../config';
import { hydrateCatalog } from '../services/catalog';

// Loads the catalogue from the backend before anything that needs it renders.
// There is no bundled fallback: if the backend can't be reached the shopper gets a retry screen.
// Plain markup (no router/store) because it renders above them.
export default function CatalogGate({ children }) {
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      await hydrateCatalog();
      setStatus('ready');
    } catch (err) {
      setError(err.message || 'Could not load the catalogue.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (status === 'ready') return children;
  return (
    <div className="container">
      <div className="empty" role={status === 'error' ? 'alert' : 'status'}>
        {status === 'loading' ? (
          <p>Loading the collection…</p>
        ) : (
          <>
            <h1 style={{ fontSize: '2rem' }}>We couldn’t load the shop</h1>
            <p>
              {CRM.apiUrl
                ? error
                : 'The backend address isn’t configured (set VITE_CRM_API_URL).'}
            </p>
            <button type="button" className="btn" onClick={load}>Try again</button>
          </>
        )}
      </div>
    </div>
  );
}
