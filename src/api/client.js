import { API_URL } from '../config';

let token = null;
let onUnauthorized = null;
export const setToken = (t) => { token = t; };
export const setOnUnauthorized = (fn) => { onUnauthorized = fn; };

async function request(method, path, body, timeout = 30000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(API_URL + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const e = data.error || {};
      if (res.status === 401 && token && onUnauthorized) onUnauthorized();
      throw Object.assign(new Error(e.message || 'Request failed'), { code: e.code || `HTTP_${res.status}`, status: res.status, details: e.details });
    }
    return data;
  } catch (err) {
    if (err.code) throw err;
    throw Object.assign(
      new Error(err.name === 'AbortError' ? 'The server took too long to respond.' : 'Cannot reach the server. Check your connection and retry.'),
      { code: 'NETWORK' }
    );
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: (p) => request('GET', p),
  post: (p, b = {}) => request('POST', p, b),
  patch: (p, b = {}) => request('PATCH', p, b),
};
