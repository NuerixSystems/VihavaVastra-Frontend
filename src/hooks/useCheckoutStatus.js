import { useEffect, useState } from 'react';
import { getCheckoutStatus } from '../services/orders';

export function useCheckoutStatus() {
  const [state, setState] = useState({
    loading: true,
    available: false,
    razorpay_enabled: false,
    cod_enabled: false,
    error: '',
  });
  useEffect(() => {
    let active = true;
    getCheckoutStatus()
      .then((result) => {
        if (active) setState({
          loading: false,
          available: result?.available === true,
          razorpay_enabled: result?.razorpay_enabled === true,
          cod_enabled: result?.cod_enabled === true,
          error: '',
        });
      })
      .catch((error) => {
        if (active) setState({
          loading: false,
          available: false,
          razorpay_enabled: false,
          cod_enabled: false,
          error: error.message || 'Could not check checkout availability.',
        });
      });
    return () => { active = false; };
  }, []);
  return state;
}
