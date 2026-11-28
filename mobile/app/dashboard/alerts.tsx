/** Favorite alerts - Rally design (screen 239) */
import { useEffect, useState } from 'react';
import { Page, Group, ToggleRow, Note, Loading } from '@/components/studio/Kit';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

const ITEMS: [string, any, string][] = [['newGifts', 'gift-outline', 'New Gifts'], ['newMembers', 'people-outline', 'New Fan Club members'], ['beefRadar', 'flame-outline', 'Beef Radar changes'], ['bigSpend', 'warning-outline', 'Big spend alerts'], ['payouts', 'time-outline', 'Payout updates']];
const DEF: Record<string, boolean> = { newGifts: true, newMembers: true, beefRadar: true, bigSpend: false, payouts: true };
export default function FavoriteAlerts() {
  const q = useApi<any>('/api/favorites/me/alerts'); // TODO(api)
  const [v, setV] = useState(DEF);
  useEffect(() => { if (q.data?.alerts) setV({ ...DEF, ...q.data.alerts }); }, [q.data]);
  const set = (k: string, on: boolean) => { const n = { ...v, [k]: on }; setV(n); act('/api/favorites/me/alerts', 'PUT', { alerts: n }, 'Alerts'); };
  return (
    <Page title="Favorite alerts">
      {q.loading && !q.data ? <Loading /> : <Group>{ITEMS.map(([k, ic, l], i) => <ToggleRow key={k} icon={ic} title={l} value={!!v[k]} onChange={(on) => set(k, on)} last={i === ITEMS.length - 1} />)}</Group>}
      <Note icon="notifications-outline" tone="mute">Choose how often: instant, hourly summary or daily summary.</Note>
    </Page>
  );
}
