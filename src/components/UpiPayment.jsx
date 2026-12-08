import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { submitOrderUtr } from '../services/orders';
import { formatPrice } from '../utils/format';
import './UpiPayment.css';

export default function UpiPayment({ order, onSubmitted }) {
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [previewUpiId, setPreviewUpiId] = useState('');
  const [previewQr, setPreviewQr] = useState('');
  const [previewError, setPreviewError] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const previewReader = useRef(null);
  const payment = order.payment;
  const reference = order.utrId;
  const isDemo = import.meta.env.VITE_ISOLATED_DEMO === '1';
  const isLocalDemo = isDemo && ['localhost', '127.0.0.1', '[::1]', '::1'].includes(window.location.hostname);

  useEffect(() => () => {
    if (previewReader.current?.readyState === FileReader.LOADING) previewReader.current.abort();
  }, []);
  useEffect(() => {
    if (!screenshot) { setScreenshotPreview(''); return undefined; }
    const url = URL.createObjectURL(screenshot);
    setScreenshotPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [screenshot]);

  const selectScreenshot = (event) => {
    const file = event.target.files?.[0];
    setScreenshot(null);
    setMessage('');
    if (!file) return;
    if (!/\.(jpe?g|png|webp)$/i.test(file.name)
      || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      || file.size === 0 || file.size > 5 * 1024 * 1024) {
      setMessage('Select a JPG, JPEG, PNG or WebP screenshot up to 5 MB.');
      event.target.value = '';
      return;
    }
    setScreenshot(file);
  };

  const previewFile = (event) => {
    if (previewReader.current?.readyState === FileReader.LOADING) previewReader.current.abort();
    setPreviewQr('');
    setPreviewError('');
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setPreviewError('Select a PNG, JPEG or WebP image up to 2 MB.');
      return;
    }
    const reader = new FileReader();
    previewReader.current = reader;
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreviewQr(reader.result);
    };
    reader.onerror = () => setPreviewError('Could not read the selected image.');
    reader.readAsDataURL(file);
  };

  if (reference && !editing && order.payment_verification_status !== 'rejected') {
    return <div className="upi-payment"><p role="status">Reference {reference} submitted. The store will verify your payment.</p>
      <button type="button" className="btn btn--ghost" onClick={() => { setUtr(reference); setEditing(true); }}>Correct reference</button></div>;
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
    if (!screenshot) {
      setMessage('Please select a payment screenshot.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await submitOrderUtr(order.id, value, screenshot);
      onSubmitted(value);
      setEditing(false);
    } catch (error) {
      setMessage(error.message || 'Could not submit the payment reference.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="upi-payment">
      {!editing && order.payment_verification_status !== 'rejected' && <div className="upi-payment__instructions">
        {isDemo ? <>
          <p role="alert">TEST ONLY: Do not pay or scan with a payment app. Enter a sample UTR below.</p>
          <QRCodeSVG className="upi-payment__qr" value={`TEST ONLY - NO PAYMENT - ${order.number}`} size={220} title="Test QR code (not a payment)" />
          {isLocalDemo && <details>
            <summary>Preview my UPI ID and QR locally</summary>
            <p role="alert">Preview only: your real QR can receive payment. Do not scan or pay. These details are not saved or sent to the server.</p>
            <label className="field">UPI ID for preview
              <input value={previewUpiId} onChange={(event) => setPreviewUpiId(event.target.value)} maxLength={255} autoComplete="off" />
            </label>
            <label className="field">QR image for preview
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={previewFile} />
            </label>
            {previewError && <p role="alert">{previewError}</p>}
            {previewUpiId && <p>Preview UPI ID: {previewUpiId}</p>}
            {previewQr && <img className="upi-payment__qr" src={previewQr} alt="Local UPI QR preview — do not scan or pay" />}
          </details>}
        </> : <>
        {payment.qr_image_url
          ? <img className="upi-payment__qr" src={payment.qr_image_url} alt="Store UPI QR code" />
          : <QRCodeSVG className="upi-payment__qr" value={uri} size={220} title="UPI payment QR code" />}
        <p>Pay <strong>{formatPrice(order.total)}</strong> to <strong>{payment.payee_name}</strong> ({payment.upi_id}).</p>
        <p>Confirm the payee and amount in your UPI app. Stock is not reserved; an unavailable item will become a backorder after verification.</p>
        <a className="btn checkout-pay-link" href={uri}>Pay with UPI app</a>
        </>}
      </div>}
      <form className="checkout-utr-form" onSubmit={submit}>
        {order.payment_verification_status === 'rejected' && <p role="alert">Your payment evidence was rejected. Resubmit your reference and screenshot; do not pay again unless the store confirms it is necessary.</p>}
        <label className="field">UPI transaction reference / UTR
          <input value={utr} onChange={(event) => setUtr(event.target.value)} maxLength={50} required />
        </label>
        <label className="field">Payment screenshot (JPG, JPEG, PNG or WebP; maximum 5 MB)
          <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={selectScreenshot} required />
        </label>
        {screenshotPreview && <img className="upi-payment__screenshot" src={screenshotPreview} alt="Selected payment screenshot preview" />}
        {message && <p role="alert">{message}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit payment reference'}</button>
      </form>
      {editing && <button type="button" className="btn btn--ghost" onClick={() => setEditing(false)}>Cancel</button>}
      <p>Payment is confirmed only after the store verifies the reference.</p>
    </div>
  );
}
