import { api } from './api';
import { clearSession, saveSession } from './session';

export { getSession } from './session';
export const logout = clearSession;

function normalizeSession(data) {
  const customer = data?.customer || {};
  if (!data?.token || customer?.id == null) {
    throw new Error('The server returned an incomplete customer session.');
  }
  return saveSession({
    token: data.token,
    token_type: data.token_type || 'bearer',
    customer: {
      id: String(customer.id),
      customer_id: Number(customer.id),
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
    },
  });
}

export const signup = async ({ name, email, password }) =>
  normalizeSession(await api('/auth/signup', {
    method: 'POST',
    body: { name: name.trim(), email: email.trim().toLowerCase(), password },
  }));

export const login = async ({ email, password }) =>
  normalizeSession(await api('/auth/login', {
    method: 'POST',
    body: { email: email.trim().toLowerCase(), password },
  }));

export async function fetchProfile() {
  const customer = await api('/auth/me');
  return { ...customer, id: String(customer.id) };
}

export async function updateProfile({ name, phone }) {
  const customer = await api('/auth/me', { method: 'PATCH', body: { name, phone } });
  return { ...customer, id: String(customer.customer_id) };
}

export async function googleLogin() {
  throw new Error('Google sign-in is not enabled for Vihana Vastra. Please use email and password.');
}

export async function changePassword() {
  throw new Error('Password change is not available in the current Vihana customer API.');
}
