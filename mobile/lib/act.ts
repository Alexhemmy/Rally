import { Alert } from 'react-native';
import { api } from '@/lib/api';

/** Runs an API call with a uniform error alert. Returns the result or undefined. TODO(api): every path used with this is assumed. */
export async function act<T = any>(path: string, method: 'POST' | 'PUT' | 'DELETE' | 'PATCH', body?: any, title = 'Rally'): Promise<T | undefined> {
  try { return await api<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch (e: any) { Alert.alert(title, e?.message || 'Something went wrong. Try again.'); return undefined; }
}
