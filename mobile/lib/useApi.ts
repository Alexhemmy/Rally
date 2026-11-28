import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';

/** GET helper: { data, loading, error, reload }. Pass null path to skip. */
export function useApi<T = any>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!path);
  const [error, setError] = useState('');
  const seq = useRef(0);
  const reload = useCallback(async () => {
    if (!path) return;
    const n = ++seq.current;
    setLoading(true); setError('');
    try { const r = await api<T>(path); if (n === seq.current) setData(r); }
    catch (e: any) { if (n === seq.current) setError(e?.message || 'Could not load'); }
    finally { if (n === seq.current) setLoading(false); }
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload, setData };
}

export const ngn = (n: number | string | null | undefined) =>
  n === null || n === undefined || n === '' || isNaN(Number(n)) ? '—' : '₦' + Number(n).toLocaleString('en-NG');
