import { CRM } from '../config';
import { getToken } from './session';

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

export const apiEnabled = () => Boolean(CRM.apiUrl);

export async function api(path, { method = 'GET', body, headers = {}, timeoutMs = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const token = getToken();
  const base = String(CRM.apiUrl || '').replace(/\/+$/, '');
  const suffix = path ? (path.startsWith('/') ? path : `/${path}`) : '';
  const isForm = body instanceof FormData;
  let response;
  try {
    response = await fetch(`${base}${suffix}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch (error) {
    const message = error?.name === 'AbortError'
      ? 'The server took too long to respond. Please try again.'
      : 'Could not connect to Vihana Vastra. Please check your connection.';
    throw new ApiError(message, 0);
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  const raw = await response.text();
  if (raw) {
    try { data = JSON.parse(raw); }
    catch {
      if (response.ok) throw new ApiError('The server returned an invalid response.', response.status);
    }
  }
  if (!response.ok) {
    const validation = Array.isArray(data?.detail)
      ? data.detail.find((item) => typeof item?.msg === 'string')
      : null;
    const detail = typeof data?.detail === 'string'
      ? data.detail
      : validation?.msg.replace(/^Value error,\s*/, '');
    throw new ApiError(detail || `Request failed (${response.status}). Please try again.`, response.status, data?.fields || {});
  }
  return data;
}
