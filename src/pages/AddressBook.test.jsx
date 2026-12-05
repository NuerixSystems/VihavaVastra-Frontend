// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import AddressBook from './AddressBook';

const mocks = vi.hoisted(() => ({ create: vi.fn(), get: vi.fn(), open: vi.fn() }));
vi.mock('../services/address', () => ({
  getAddresses: mocks.get, createAddress: mocks.create,
  updateAddress: vi.fn(), deleteAddress: vi.fn(), setDefaultAddress: vi.fn(),
}));
vi.mock('../context/UIContext', () => ({ useUI: () => ({ open: mocks.open }) }));
vi.mock('../services/auth', () => ({
  getSession: () => ({ token: 'test', customer: { email: 'account@example.com' } }),
}));
vi.mock('../services/session', () => ({ clearSession: vi.fn(), subscribeSession: () => () => {} }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it('sends the email entered in the address form', async () => {
  mocks.get.mockResolvedValue([]);
  mocks.create.mockResolvedValue({});
  const user = userEvent.setup();
  render(<AddressBook />);
  await user.type(screen.getByLabelText('Full Name'), 'Test');
  await user.type(screen.getByLabelText('Phone (10 digits)'), '9876543210');
  await user.type(screen.getByLabelText('Email Address'), 'delivery@example.com');
  await user.type(screen.getByLabelText('Address Line'), 'Test street');
  await user.type(screen.getByLabelText('City'), 'Chennai');
  await user.type(screen.getByLabelText('State'), 'TN');
  await user.type(screen.getByLabelText('Pincode'), '600001');
  await user.click(screen.getByRole('button', { name: 'Save Address' }));
  await waitFor(() => expect(mocks.create).toHaveBeenCalledWith(
    expect.objectContaining({ email: 'delivery@example.com' }),
  ));
});
