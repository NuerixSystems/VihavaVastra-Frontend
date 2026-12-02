import { api } from './api';

const unwrap = (value) => value?.address ?? value?.data?.address ?? value?.data ?? value;
const normalize = (raw = {}) => {
  const a = unwrap(raw) || {};
  return {
    ...a,
    id: a.address_id ?? a.id ?? a.addressId,
    name: a.full_name ?? a.name ?? '',
    phone: a.phone ?? '',
    addressLine: [a.address_line1 ?? a.addressLine ?? '', a.address_line2 ?? a.addressLine2 ?? ''].filter(Boolean).join(', '),
    city: a.city ?? '',
    state: a.state ?? '',
    pincode: a.postal_code ?? a.pincode ?? '',
    country: a.country || 'India',
    isDefault: Boolean(a.is_default ?? a.isDefault),
    email: a.email ?? '',
  };
};
const listFrom = (r) => {
  if (Array.isArray(r)) return r;
  for (const candidate of [r?.addresses, r?.items, r?.results, r?.data, r?.data?.addresses]) {
    if (Array.isArray(candidate)) return candidate;
  }
  return [];
};
const payload = (d) => ({
  full_name: d.full_name ?? d.name,
  phone: d.phone,
  address_line1: d.address_line1 ?? d.addressLine,
  address_line2: d.address_line2 ?? d.addressLine2 ?? null,
  city: d.city, state: d.state,
  postal_code: d.postal_code ?? d.pincode,
  country: d.country || 'India',
  is_default: Boolean(d.is_default ?? d.isDefault),
});
export const getAddresses = async () => listFrom(await api('/addresses/')).map(normalize).filter((a) => a.id != null);
export const createAddress = async (data) => {
  const response = await api('/addresses/', { method: 'POST', body: payload(data) });
  const address = normalize(response);
  if (address.id != null) return address;
  const list = await getAddresses();
  const match = list.find((a) => a.phone === data.phone && a.name === data.name && a.addressLine.startsWith(data.addressLine || ''));
  if (match) return match;
  throw new Error('Address was saved, but the API did not return its ID. Refresh saved addresses and try again.');
};
export const updateAddress = async (id, data) => normalize(await api(`/addresses/${id}`, { method: 'PUT', body: payload(data) }));
export const setDefaultAddress = async (id) => normalize(await api(`/addresses/${id}/default`, { method: 'PATCH' }));
export const deleteAddress = (id) => api(`/addresses/${id}`, { method: 'DELETE' });
