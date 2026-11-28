import { requireSessionOrClear, setToken, getToken, clearToken, touchActivity } from './session';
import { getApiUrl } from './config';
import { emitApiEvent } from './apiEvents';

export { getToken, setToken, clearToken };

export async function api<T>(
  path: string,
  options: RequestInit & { token?: string; skipAuth?: boolean } = {}
): Promise<T> {
  const { token: tokenOpt, skipAuth, ...init } = options;
  let token = tokenOpt;
  if (!skipAuth && !token) token = requireSessionOrClear() || undefined;

  const base = await getApiUrl();
  if (!base) {
    throw new Error('No server connected yet. Open Connection settings to add your Rally server.');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
  };
  const res = await fetch(base + path, { ...init, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    const msg = String((data as any)?.error?.message || '');
    if (msg.toLowerCase().includes('inactivity') || msg.toLowerCase().includes('expired')) {
      const had = !!token;
      clearToken();
      if (had && !skipAuth) emitApiEvent({ type: 'session-ended' });
    }
  }
  // TODO(api): confirm the status codes and fields below with the backend.
  if (res.status === 429) {
    const ra = Number(res.headers.get('retry-after')) || 120;
    emitApiEvent({ type: 'slow-down', minutes: Math.max(1, Math.ceil(ra / 60)) });
  } else if (res.status === 503) {
    emitApiEvent({ type: 'maintenance', back: (data as any)?.error?.backAt, status: (data as any)?.error?.statusUrl });
  } else if (res.status === 426) {
    emitApiEvent({ type: 'update-required', url: (data as any)?.error?.storeUrl });
  }
  if (!res.ok) throw new Error((data as any)?.error?.message || 'Request failed');
  if (token) touchActivity();
  return data as T;
}
