/** Review status - Rally design (screen 180) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Loading, Failed, Note } from '@/components/studio/Kit';
import { Timeline } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function ReviewStatus() {
  const { colors } = useTheme(); const router = useRouter();
  const q = useApi<any>('/api/favorite-requests/mine'); // TODO(api): { status, steps:[{title,body,state}], etaText }
  const d = q.data?.request || q.data || {};
  if (d.status && d.status !== 'in_review' && d.status !== 'pending') setTimeout(() => router.replace({ pathname: '/favorite-status/decision', params: { outcome: d.status } } as any), 0);
  return (
    <Page title="Review status" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="time-outline" size={24} color={colors.onPrimary} /></View>
          <View><Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>In review</Text><Text style={{ color: colors.mute, fontSize: 13 }}>{d.etaText || 'Usually 3 business days'}</Text></View>
        </View>
        <Timeline steps={d.steps || [{ title: 'Request received', state: 'done' }, { title: 'Identity checked', state: 'now' }, { title: 'Reviewer reading your samples', state: 'next' }, { title: 'Decision', body: 'You get a notification', state: 'next' }]} />
        <Note icon="notifications-outline" tone="mute">We tell you the moment there is a decision.</Note>
      </>)}
    </Page>
  );
}
