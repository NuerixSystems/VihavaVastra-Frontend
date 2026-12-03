import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { submitOrderUtr } from '../services/orders';
import { formatPrice } from '../utils/format';

export default function UpiPayment({ order, onSubmitted }) {
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const payment = order.payment;
  const reference = order.utrId;
  const isDemo = import.meta.env.VITE_ISOLATED_DEMO === '1';

  if (reference && !editing) {
    return <><p role="status">Reference {reference} submitted. The store will verify your payment.</p>
      <button type="button" className="btn btn--ghost" onClick={() => { setUtr(reference); setEditing(true); }}>Correct reference</button></>;
  }
  if (!payment?.upi_id || !payment?.payee_name) {
    return <p role="alert">UPI details are unavailable. Contact the store before paying.</p>;
  }
  const params = new URLSearchParams({
    pa: payment.upi_id, pn: payment.payee_name,
    am: Number(order.total).toFixed(2), cu: 'INR', tn: `Order ${order.number}`,
  });
  const uri = `upi://pay?${params.toString()}`;
  const submit = async (event) => {
    event.preventDefault();
    const value = utr.trim();
    if (!/^[a-z0-9]{6,50}$/i.test(value)) {
      setMessage('Enter a valid UTR with 6–50 letters or numbers.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await submitOrderUtr(order.id, value);
      onSubmitted(value);
      setEditing(false);
    } catch (error) {
      setMessage(error.message || 'Could not submit the payment reference.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {!editing && <>
        {isDemo ? <>
          <p role="alert">TEST ONLY: Do not pay or scan with a payment app. Enter a sample UTR below.</p>
          <QRCodeSVG value={`TEST ONLY - NO PAYMENT - ${order.number}`} size={220} title="Test QR code (not a payment)" />
        </> : <>
        {payment.qr_image_url
          ? <img className="checkout-qr-image" src={payment.qr_image_url} alt="Store UPI QR code" />
          : <QRCodeSVG value={uri} size={220} title="UPI payment QR code" />}
        <p>Pay <strong>{formatPrice(order.total)}</strong> to <strong>{payment.payee_name}</strong> ({payment.upi_id}).</p>
        <p>Confirm the payee and amount in your UPI app. Stock is not reserved; an unavailable item will become a backorder after verification.</p>
        <a className="btn checkout-pay-link" href={uri}>Pay with UPI app</a>
        </>}
      </>}
      <form className="checkout-utr-form" onSubmit={submit}>
        <label className="field">UPI transaction reference / UTR
          <input value={utr} onChange={(event) => setUtr(event.target.value)} maxLength={50} required />
        </label>
        {message && <p role="alert">{message}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit payment reference'}</button>
      </form>
      {editing && <button type="button" className="btn btn--ghost" onClick={() => setEditing(false)}>Cancel</button>}
      <p>Payment is confirmed only after the store verifies the reference.</p>
    </>
  );
}
