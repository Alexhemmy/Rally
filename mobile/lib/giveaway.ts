import { ngn } from '@/lib/useApi';

export const prizeText = (amount: number, currency?: string) => (!currency || currency === 'NGN' ? ngn(amount) : `${amount} ${currency}`);

export function closesIn(iso?: string): string {
  const ms = iso ? new Date(iso).getTime() - Date.now() : NaN;
  if (isNaN(ms)) return '—';
  if (ms <= 0) return 'Closed';
  const h = Math.floor(ms / 3600000), d = Math.floor(h / 24);
  return d > 0 ? `${d}d ${h % 24}h` : `${h}h ${Math.floor((ms % 3600000) / 60000)}m`;
}
