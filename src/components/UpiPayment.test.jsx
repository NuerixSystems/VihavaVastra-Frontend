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
    mocks.submit.mockResolvedValue({});
    const onSubmitted = vi.fn();
    const { container } = render(<UpiPayment order={order} onSubmitted={onSubmitted} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('Pay with UPI app').getAttribute('href')).toContain('store%40bank');
    fireEvent.change(screen.getByLabelText('UPI transaction reference / UTR'), { target: { value: '123456789012' } });
    fireEvent.click(screen.getByText('Submit payment reference'));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledWith('EC123', '123456789012'));
    expect(onSubmitted).toHaveBeenCalledWith('123456789012');
  });

  it('does not ask a customer to pay again after submitting a reference', () => {
    render(<UpiPayment order={{ ...order, utrId: '123456789012' }} onSubmitted={vi.fn()} />);
    expect(screen.queryByText('Pay with UPI app')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('123456789012');
  });

  it('prevents real payment links and renders a non-payment QR in isolated demo mode', () => {
    vi.stubEnv('VITE_ISOLATED_DEMO', '1');
    render(<UpiPayment order={order} onSubmitted={vi.fn()} />);
    expect(screen.getByRole('alert').textContent).toContain('Do not pay');
    expect(screen.getByTitle('Test QR code (not a payment)')).not.toBeNull();
    expect(screen.queryByText('Pay with UPI app')).toBeNull();
    expect(screen.queryByText('store@bank', { exact: false })).toBeNull();
  });
});
