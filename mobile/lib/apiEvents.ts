/** Global app events raised by `api()` so the root layout can show the right system screen (245 to 249). */
export type ApiEvent =
  | { type: 'session-ended' }
  | { type: 'slow-down'; minutes: number }
  | { type: 'maintenance'; back?: string; status?: string }
  | { type: 'update-required'; url?: string };
type L = (e: ApiEvent) => void;
const ls = new Set<L>();
let last = 0;
export function onApiEvent(l: L) { ls.add(l); return () => { ls.delete(l); }; }
/** Debounced so a burst of failing calls opens one screen. */
export function emitApiEvent(e: ApiEvent) { const now = Date.now(); if (now - last < 4000) return; last = now; ls.forEach((l) => l(e)); }
