import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { AFTER_ADD_PATH } from '../hooks/useAddToCart';
import { useIsLoggedIn } from '../hooks/useIsLoggedIn';

// Renders nothing. When a guest clicked Add to Cart, logged in or signed up, and the login modal is still
// waiting, this adds the originally chosen product, design and quantity, then continues as a normal add would.
export default function PendingCartAdd() {
  const loggedIn = useIsLoggedIn();
  const { pendingAdd, setPendingAdd, close } = useUI();
  const { addToCart } = useStore();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  useEffect(() => {
    if (!loggedIn || !pendingAdd || inFlight.current) return;
    inFlight.current = true;
    setPendingAdd(null); // consume first: it must only ever be added once
    addToCart(pendingAdd.id, pendingAdd.designId, pendingAdd.variantId, pendingAdd.qty).then((result) => {
      close();
      if (result.ok) navigate(AFTER_ADD_PATH);
      else setError(result.message || 'Could not add the item to your cart.');
    }).finally(() => { inFlight.current = false; });
  }, [loggedIn, pendingAdd, setPendingAdd, addToCart, close, navigate]);

  return error ? <p role="alert">{error}</p> : null;
}
