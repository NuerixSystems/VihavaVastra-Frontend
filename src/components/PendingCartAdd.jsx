
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { AFTER_ADD_PATH } from '../hooks/useAddToCart';
import { useIsLoggedIn } from '../hooks/useIsLoggedIn';

export default function PendingCartAdd() {
  const loggedIn = useIsLoggedIn();

  const { pendingAdd, setPendingAdd, close } = useUI();
  const { addToCart } = useStore();

  const navigate = useNavigate();

  const [error, setError] = useState('');
  const inFlight = useRef(false);

  useEffect(() => {
    if (!loggedIn || !pendingAdd || inFlight.current) {
      return;
    }

    inFlight.current = true;
    setError('');

    // Consume pending item first to prevent duplicate additions.
    setPendingAdd(null);

    const addPendingItem = async () => {
      try {
        const result = await addToCart(
          pendingAdd.id,
          pendingAdd.designId ?? null,
          pendingAdd.variantId ?? null,
          pendingAdd.qty ?? 1,
          {
            size: pendingAdd.size ?? null,
            color: pendingAdd.color ?? null,
            fabric: pendingAdd.fabric ?? null,
          }
        );

        close();

        if (result?.ok) {
          navigate(AFTER_ADD_PATH);
        } else {
          setError(
            result?.message ||
              'Could not add the item to your cart.'
          );
        }
      } catch (err) {
        setError(
          err.message || 'Could not add the item to your cart.'
        );
      } finally {
        inFlight.current = false;
      }
    };

    addPendingItem();
  }, [
    loggedIn,
    pendingAdd,
    setPendingAdd,
    addToCart,
    close,
    navigate,
  ]);

  return error ? (
    <p role="alert">{error}</p>
  ) : null;
}
