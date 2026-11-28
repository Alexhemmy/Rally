/** Rivalry settings - Rally design (screen 140) */
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Page, Cap, Group, Row, ToggleRow, Note } from '@/components/studio/Kit';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

type S = { enabled: boolean; heat: string; alerts: boolean; showInFeed: boolean; muted: string[]; isMinor?: boolean };
const D: S = { enabled: false, heat: 'friendly', alerts: false, showInFeed: true, muted: [] };
const HEAT = ['friendly', 'spicy', 'fierce'];
export default function RivalrySettings() {
  const q = useApi<S>('/api/rivalries/settings'); // TODO(api)
  const [s, setS] = useState<S>(D);
  useEffect(() => { if (q.data) setS({ ...D, ...q.data }); }, [q.data]);
  const set = (p: Partial<S>) => { setS((c) => ({ ...c, ...p })); api('/api/rivalries/settings', { method: 'PUT', body: JSON.stringify(p) }).catch(() => {}); };
  return (
    <Page title="Rivalry">
      <View style={{ marginTop: 10 }}><Group><ToggleRow icon="flame-outline" title="Take part in Rivalry" value={s.enabled && !s.isMinor} onChange={(v) => !s.isMinor && set({ enabled: v })} last /></Group></View>
      {s.enabled && (<>
        <Cap>How heated?</Cap>
        <Group>{HEAT.map((h, i) => <Row key={h} title={h[0].toUpperCase() + h.slice(1)} body={h === 'friendly' ? 'Light banter' : h === 'spicy' ? 'Cheeky jabs' : 'Full contest'} value={s.heat === h ? 'Selected' : ''} onPress={() => set({ heat: h })} last={i === 2} />)}</Group>
        <View style={{ marginTop: 14 }}><Group>
          <ToggleRow icon="notifications-outline" title="Rivalry alerts" value={s.alerts} onChange={(v) => set({ alerts: v })} />
          <ToggleRow icon="eye-outline" title="Show Rivalry in my feed" value={s.showInFeed} onChange={(v) => set({ showInFeed: v })} />
          <Row icon="volume-mute-outline" title="Mute a fandom" value={s.muted.length ? String(s.muted.length) : 'None'} last />
        </Group></View>
      </>)}
      <View style={{ marginTop: 14 }}><Note icon="information-circle-outline" tone="mute">Turn Rivalry off any time and it disappears from your feed. Under 18s cannot take part.</Note></View>
    </Page>
  );
}
