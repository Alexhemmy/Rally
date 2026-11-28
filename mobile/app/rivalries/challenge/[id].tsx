/** Challenge received - Rally design (screen 142) */
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Challenge() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/rivalries/faceoffs/${id}`); // TODO(api)
  const c = q.data?.faceOff || q.data || {};
  async function act(a: 'accept' | 'decline') { try { await api(`/api/rivalries/faceoffs/${id}/${a}`, { method: 'POST' }); if (a === 'accept') router.replace('/rivalries' as any); else router.back(); } catch (e: any) { Alert.alert('Challenge', e.message || 'Try again.'); } }
  return (
    <Page title="Challenge" footer={<Footer label="Accept challenge" onPress={() => act('accept')} link="Decline" onLink={() => act('decline')} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ padding: 16, borderRadius: 22, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10, alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}><View style={{ alignItems: 'center' }}><Avatar name={c.challenger?.displayName || '?'} size={64} /><Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>{(c.challenger?.displayName || '').split(' ')[0]}</Text></View><Text style={{ color: colors.gold, fontSize: 22, fontWeight: '900' }}>VS</Text><View style={{ alignItems: 'center' }}><Avatar name="You" size={64} /><Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>You</Text></View></View>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 14, textAlign: 'center' }}>{c.topic}</Text>
            <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 2 }}>{[c.durationLabel, c.heat && c.heat[0].toUpperCase() + c.heat.slice(1)].filter(Boolean).join(' · ')}</Text>
          </View>
          {!!c.message && <View style={{ padding: 14, borderRadius: 18, backgroundColor: colors.panel2, marginTop: 12 }}><Text style={{ color: colors.text, fontSize: 15, fontStyle: 'italic' }}>“{c.message}”</Text><Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 4 }}>{c.challenger?.displayName}</Text></View>}
          <View style={{ marginTop: 12 }}><Note icon="time-outline" tone="mute">{c.expiresIn ? `This challenge expires in ${c.expiresIn}.` : 'Challenges expire after 24 hours.'}</Note></View>
        </>
      )}
    </Page>
  );
}
