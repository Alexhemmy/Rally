/** Privacy and safety - Rally design (screen 112) */
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Cap, Group, Row, ToggleRow, Note } from '@/components/studio/Kit';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

const WHO = ['Everyone', 'Followers', 'Nobody'];
type P = { messages: string; replies: string; anonDefault: boolean; showOnWalls: boolean; safeMode: boolean; blockedCount?: number; rivalry?: boolean; isMinor?: boolean };
const D: P = { messages: 'Followers', replies: 'Everyone', anonDefault: false, showOnWalls: true, safeMode: false };

export default function PrivacySafety() {
  const router = useRouter();
  const q = useApi<P>('/api/users/me/privacy'); // TODO(api)
  const [p, setP] = useState<P>(D);
  useEffect(() => { if (q.data) setP({ ...D, ...q.data }); }, [q.data]);
  const set = (patch: Partial<P>) => { setP((c) => ({ ...c, ...patch })); api('/api/users/me/privacy', { method: 'PUT', body: JSON.stringify(patch) }).catch(() => {}); };
  const cycle = (k: 'messages' | 'replies') => set({ [k]: WHO[(WHO.indexOf(p[k]) + 1) % WHO.length] } as any);
  const minor = !!p.isMinor;

  return (
    <Page title="Privacy and safety">
      <Cap>Who can reach you</Cap>
      <Group>
        <Row icon="paper-plane-outline" title="Messages" value={minor ? 'People I follow' : p.messages} onPress={minor ? undefined : () => cycle('messages')} />
        <Row icon="chatbox-outline" title="Replies to my comments" value={p.replies} onPress={() => cycle('replies')} last />
      </Group>
      <Cap>Giving</Cap>
      <Group>
        <ToggleRow icon="eye-off-outline" title="Gift anonymously by default" value={p.anonDefault} onChange={(v) => set({ anonDefault: v })} />
        <ToggleRow icon="trophy-outline" title="Show me on supporter walls" value={p.showOnWalls} onChange={(v) => set({ showOnWalls: v })} last />
      </Group>
      <Cap>Safety</Cap>
      <Group>
        <Row icon="shield-checkmark-outline" title="Safe mode" value={p.safeMode || minor ? 'On' : 'Off'} onPress={minor ? undefined : () => set({ safeMode: !p.safeMode })} />
        <Row icon="ban-outline" title="Blocked and muted" value={p.blockedCount != null ? String(p.blockedCount) : undefined} onPress={() => router.push('/blocked' as any)} />
        <Row icon="flame-outline" title="Rivalry" value={p.rivalry ? 'Opted in' : 'Opted out'} onPress={() => router.push('/rivalries/settings' as any)} last />
      </Group>
      <View style={{ marginTop: 14 }}><Note>Safe mode adds limits on messages, Rivalry and spending. It is on by default for under 18s.</Note></View>
    </Page>
  );
}
