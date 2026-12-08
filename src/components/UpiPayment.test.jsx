// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import UpiPayment from './UpiPayment';

const mocks = vi.hoisted(() => ({ submit: vi.fn() }));
vi.mock('../services/orders', () => ({ submitOrderUtr: mocks.submit }));
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllEnvs(); });

describe('manual UPI payment', () => {
  const order = {
    id: 'EC123', number: 'EC123', total: 1200, utrId: '',
    payment: { upi_id: 'store@bank', payee_name: 'Store', qr_image_url: null },
  };
  it('renders the QR locally and submits the payment reference', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:test'), revokeObjectURL: vi.fn() }));
    mocks.submit.mockResolvedValue({});
    const onSubmitted = vi.fn();
    const { container } = render(<UpiPayment order={order} onSubmitted={onSubmitted} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('Pay with UPI app').getAttribute('href')).toContain('store%40bank');
    fireEvent.change(screen.getByLabelText('UPI transaction reference / UTR'), { target: { value: '123456789012' } });
    const file = new File(['image'], 'payment.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText(/Payment screenshot/), { target: { files: [file] } });
    expect(await screen.findByAltText('Selected payment screenshot preview')).toBeTruthy();
    fireEvent.submit(container.querySelector('form'));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledWith('EC123', '123456789012', file));
    expect(onSubmitted).toHaveBeenCalledWith('123456789012');
  });

  it('rejects invalid screenshot files', () => {
    render(<UpiPayment order={order} onSubmitted={vi.fn()} />);
    const file = new File(['bad'], 'payment.svg', { type: 'image/svg+xml' });
    fireEvent.change(screen.getByLabelText(/Payment screenshot/), { target: { files: [file] } });
    expect(screen.getByText(/Select a JPG, JPEG, PNG or WebP screenshot/)).toBeTruthy();
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it('lets the customer replace a screenshot before submission', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:test'), revokeObjectURL: vi.fn() }));
    mocks.submit.mockResolvedValue({});
    const { container } = render(<UpiPayment order={order} onSubmitted={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('UPI transaction reference / UTR'), { target: { value: '123456789012' } });
    const input = screen.getByLabelText(/Payment screenshot/);
    fireEvent.change(input, { target: { files: [new File(['first'], 'first.jpg', { type: 'image/jpeg' })] } });
    const replacement = new File(['second'], 'second.webp', { type: 'image/webp' });
    fireEvent.change(input, { target: { files: [replacement] } });
    fireEvent.submit(container.querySelector('form'));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledWith('EC123', '123456789012', replacement));
  });

  it('does not ask a customer to pay again after submitting a reference', () => {
    render(<UpiPayment order={{ ...order, utrId: '123456789012' }} onSubmitted={vi.fn()} />);
    expect(screen.queryByText('Pay with UPI app')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('123456789012');
  });

  it('allows rejected evidence to be resubmitted without prompting another payment', () => {
    render(<UpiPayment order={{ ...order, utrId: '123456789012', payment_verification_status: 'rejected' }} onSubmitted={vi.fn()} />);
    expect(screen.queryByText('Pay with UPI app')).toBeNull();
    expect(screen.getByText(/do not pay again/)).toBeTruthy();
    expect(screen.getByLabelText(/Payment screenshot/)).toBeTruthy();
  });

  it('prevents real payment links and renders a non-payment QR in isolated demo mode', () => {
    vi.stubEnv('VITE_ISOLATED_DEMO', '1');
    render(<UpiPayment order={order} onSubmitted={vi.fn()} />);
    expect(screen.getByText('TEST ONLY: Do not pay or scan with a payment app. Enter a sample UTR below.')).not.toBeNull();
    expect(screen.getByTitle('Test QR code (not a payment)')).not.toBeNull();
    expect(screen.queryByText('Pay with UPI app')).toBeNull();
    expect(screen.queryByText('store@bank', { exact: false })).toBeNull();
  });

  it('previews a local QR without sending UPI details to the server', async () => {
    vi.stubEnv('VITE_ISOLATED_DEMO', '1');
    render(<UpiPayment order={order} onSubmitted={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('UPI ID for preview'), { target: { value: 'preview@bank' } });
    const file = new File(['test image'], 'qr.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('QR image for preview'), { target: { files: [file] } });
    const image = await screen.findByAltText('Local UPI QR preview — do not scan or pay');
    expect(image.getAttribute('src')).toMatch(/^data:image\/png;base64,/);
    expect(screen.getByText('Preview UPI ID: preview@bank')).not.toBeNull();
    expect(screen.queryByText('Pay with UPI app')).toBeNull();
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it('rejects unsupported local preview files', () => {
    vi.stubEnv('VITE_ISOLATED_DEMO', '1');
    render(<UpiPayment order={order} onSubmitted={vi.fn()} />);
    const file = new File(['invalid'], 'qr.svg', { type: 'image/svg+xml' });
    fireEvent.change(screen.getByLabelText('QR image for preview'), { target: { files: [file] } });
    expect(screen.getByText('Select a PNG, JPEG or WebP image up to 2 MB.')).not.toBeNull();
    expect(screen.queryByAltText('Local UPI QR preview — do not scan or pay')).toBeNull();
  });
});
