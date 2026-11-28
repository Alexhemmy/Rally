/** Parent view - Rally design (screen 136). For a linked guardian account. */
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Tile, Cap, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

export default function ParentView() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const q = useApi<any>(`/api/guardian/children/${id || 'first'}`); // TODO(api)
  const c = q.data?.child || q.data || {};
  const go = (k: string) => router.push({ pathname: '/teens/limits', params: { id: c.id || id, field: k } } as any);
  return (
    <Page title="Parent view" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }}>
            <Avatar name={c.displayName || '?'} size={42} />
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{c.displayName}{c.age ? `, ${c.age}` : ''}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>Safe mode on</Text></View>
            <View style={{ paddingHorizontal: 10, height: 24, borderRadius: 12, backgroundColor: colors.teal + '26', justifyContent: 'center' }}><Text style={{ color: colors.teal, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>PROTECTED</Text></View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <Tile label="Time today" value={c.todayMinutes != null ? `${c.todayMinutes}m` : '—'} delta={c.timeLimit ? `Limit ${c.timeLimit}` : undefined} />
            <Tile label="Spent this month" value={ngn(c.spentNgn)} delta={c.limitNgn ? `Limit ${ngn(c.limitNgn)}` : undefined} />
          </View>
          <Cap>Controls</Cap>
          <Group>
            <Row icon="time-outline" title="Daily time limit" value={c.timeLimit} onPress={() => go('time')} />
            <Row icon="card-outline" title="Monthly spending limit" value={ngn(c.limitNgn)} onPress={() => go('spend')} />
            <Row icon="paper-plane-outline" title="Who can message" value={c.messages || 'Followers'} onPress={() => go('messages')} />
            <Row icon="moon-outline" title="Quiet hours" value={c.quiet} onPress={() => go('quiet')} last />
          </Group>
          <View style={{ marginTop: 14 }}><Note icon="lock-closed-outline" tone="mute">You can see time and spending. You cannot read messages or see who {c.displayName?.split(' ')[0] || 'they'} follows.</Note></View>
        </>
      )}
    </Page>
  );
}
