/** Favorite's community: channels and members - Rally design (screen 236) */
import { useState } from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Pills, Group, Row, Loading, Failed } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

const ICON: Record<string, any> = { chat: 'chatbox-outline', art: 'image-outline', translations: 'globe-outline', events: 'calendar-outline', banter: 'flame-outline' };
export default function Community() {
  const router = useRouter(); const { handle } = useLocalSearchParams<{ handle: string }>();
  const q = useApi<any>(`/api/communities/${handle}`); // TODO(api): { name, channels:[{id,kind,name,newCount,optIn}], members:[{id,name,role}] }
  const [tab, setTab] = useState<'channels' | 'members'>('channels'); const d = q.data || {};
  const open = (c: any) => { if (c.kind === 'art') router.push({ pathname: '/community/art/[handle]', params: { handle } } as any); else if (c.kind === 'banter') router.push({ pathname: '/rivalries/conduct', params: { next: '/rivalries' } } as any); };
  return (
    <Page title={d.name ? `${d.name}'s community` : 'Community'} onRefresh={q.reload} refreshing={q.loading}>
      <Pills value={tab} onChange={setTab} options={[{ value: 'channels', label: 'Channels' }, { value: 'members', label: 'Members' }]} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : tab === 'channels'
        ? <Group>{(d.channels || []).map((c: any, i: number, a: any[]) => <Row key={c.id} icon={ICON[c.kind] || 'chatbox-outline'} title={c.name} onPress={() => open(c)} last={i === a.length - 1} value={c.optIn ? 'Opt in' : c.newCount ? `${c.newCount} new` : undefined} />)}</Group>
        : <Group>{(d.members || []).map((m: any, i: number, a: any[]) => <Row key={m.id} title={m.name} body={m.role} last={i === a.length - 1} right={<Initials name={m.name} size={38} />} />)}</Group>}
    </Page>
  );
}
