/** Team roles and audit log - Rally design (screen 229) */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Pills, Cap, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge, Initials } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

export default function Team() {
  const router = useRouter();
  const [tab, setTab] = useState<'roles' | 'log'>('roles');
  const q = useApi<any>('/api/favorites/me/team'); // TODO(api): { members:[{id,name,role,note}], log:[{id,title,when}] }
  const d = q.data || {};
  return (
    <Page title="Team" onRefresh={q.reload} refreshing={q.loading} right={<Text onPress={() => router.push('/dashboard/appoint-moderator' as any)} accessibilityRole="button" style={{ color: '#FFB429', fontWeight: '800', fontSize: 15 }}>Add</Text>}>
      <Pills value={tab} onChange={setTab} options={[{ value: 'roles', label: 'Roles' }, { value: 'log', label: 'Audit log' }]} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : tab === 'roles' ? (<>
        <Group>{(d.members || []).map((m: any, i: number, a: any[]) => <Row key={m.id} title={m.name} body={m.note} last={i === a.length - 1} right={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Badge label={m.role} tone={m.role === 'owner' ? 'teal' : m.role === 'editor' ? 'gold' : 'mute'} /><Initials name={m.name} size={38} /></View>} />)}</Group>
      </>) : (<>
        <Cap>Latest changes</Cap>
        <Group>{(d.log || []).map((l: any, i: number, a: any[]) => <Row key={l.id || i} icon="time-outline" title={l.title} body={l.when} last={i === a.length - 1} />)}</Group>
      </>)}
      <Note>Only the owner can change payout details or roles.</Note>
    </Page>
  );
}
