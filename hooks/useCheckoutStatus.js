import { useEffect, useState } from 'react';
import { getCheckoutStatus } from '../services/orders';

export function useCheckoutStatus() {
  const [state, setState] = useState({ loading: true, available: false, error: '' });
  useEffect(() => {
    let active = true;
    getCheckoutStatus()
      .then((result) => {
        if (active) setState({ loading: false, available: result?.available === true, error: '' });
      })
      .catch((error) => {
        if (active) setState({ loading: false, available: false, error: error.message || 'Could not check checkout availability.' });
      });
    return () => { active = false; };
  }, []);
  return state;
}
