// Vihana customer session. CRM admin credentials are never used by the storefront.
const KEY = import.meta.env.VITE_ISOLATED_DEMO === '1'
  ? 'vihana-vastra:isolated-demo:customer-session:v1'
<<<<<<< HEAD
  : 'vihana-vastra:customer-session:v1';
=======
  : 'zara-collections:customer-session:v1';
>>>>>>> 8bbe082a2694593601dfecfebfe38aeab194d60c
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

export function getSession() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    return value?.token && value?.customer ? value : null;
  } catch { return null; }
}
export const getToken = () => getSession()?.token ?? null;
export function subscribeSession(fn) {
  listeners.add(fn);
  const onStorage = (event) => { if (event.key === KEY || event.key === null) fn(); };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(fn); window.removeEventListener('storage', onStorage); };
}
export function saveSession(session) {
  try { localStorage.setItem(KEY, JSON.stringify(session)); } catch { /* storage unavailable */ }
  notify();
  return session;
}
export function clearSession() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  notify();
}
