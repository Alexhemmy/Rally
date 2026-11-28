/** Scheduled - Rally design (screen 132) */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Page, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar, EmptyState, Segmented } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Scheduled() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<'reminders' | 'mine'>('reminders');
  const q = useApi<{ items: any[] }>(`/api/live/scheduled?scope=${tab}`); // TODO(api)
  const [off, setOff] = useState<Record<string, boolean>>({});
  const items = q.data?.items || [];
  function toggle(id: string) { const o = !off[id]; setOff((x) => ({ ...x, [id]: o })); api(`/api/live/${id}/remind`, { method: o ? 'DELETE' : 'POST' }).catch(() => setOff((x) => ({ ...x, [id]: !o }))); }
  return (
    <Page title="Scheduled" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Segmented value={tab} onChange={setTab} options={[{ value: 'reminders', label: 'Reminders' }, { value: 'mine', label: 'My lives' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !items.length ? <EmptyState icon="calendar-outline" title="Nothing scheduled" body="Tap Remind me on an upcoming live and it will show here." /> : items.map((s) => (
        <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginBottom: 10 }}>
          <Avatar name={s.hostName || s.title} size={42} />
          <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>{s.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{s.hostName}{s.startsAt ? ' · ' + new Date(s.startsAt).toLocaleString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : ''}</Text></View>
          <Pressable onPress={() => toggle(s.id)} accessibilityRole="button" style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: colors.panel2, justifyContent: 'center' }}><Text style={{ color: colors.mute, fontSize: 12.5, fontWeight: '700' }}>{off[s.id] ? 'Remind me' : 'Reminder on'}</Text></Pressable>
        </View>))}
      <Note icon="notifications-outline" tone="mute">We remind you 10 minutes before. Turn reminders off any time in Notification settings.</Note>
    </Page>
  );
}
