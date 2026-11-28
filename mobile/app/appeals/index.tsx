/** Appeals tracker - Rally design (screen 242). ?noticeId= starts a new appeal when none is open. */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Page, Footer, Loading, Failed } from '@/components/studio/Kit';
import { Badge, Progress, Timeline } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function Appeals() {
  const { colors } = useTheme(); const { noticeId } = useLocalSearchParams<{ noticeId?: string }>();
  const q = useApi<any>('/api/account/appeals/current'); // TODO(api): { appeal:{title,status,step,steps,timeline:[{title,body,state}]} } or { appeal:null }
  const a = q.data?.appeal; const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  async function send() { setBusy(true); const r = await act('/api/account/appeals', 'POST', { noticeId, message: msg.trim() }, 'Appeal'); setBusy(false); if (r !== undefined) { setMsg(''); q.reload(); Alert.alert('Appeal sent', 'A second reviewer looks at it. Decision within 5 days.'); } }
  return (
    <Page title="Appeals" onRefresh={q.reload} refreshing={q.loading} footer={!a && !q.loading ? <Footer label="Send appeal" onPress={send} loading={busy} disabled={!msg.trim()} /> : undefined}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : a ? (<>
        <View style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{a.title}</Text><Badge label={a.status || 'In review'} tone="gold" /></View>
          <Text style={{ color: colors.mute, fontSize: 13, textAlign: 'right', marginVertical: 8 }}>Step {a.step ?? 1} of {a.steps ?? 4}</Text>
          <Progress pct={((a.step ?? 1) / (a.steps ?? 4)) * 100} />
        </View>
        <Timeline steps={a.timeline || []} />
      </>) : (<View style={{ marginTop: 14 }}><Text style={{ color: colors.mute, fontSize: 14.5, marginBottom: 12 }}>Tell us why this decision should change. A second reviewer reads it.</Text><TextField value={msg} onChangeText={setMsg} multiline maxLength={500} placeholder="What happened?" accessibilityLabel="Appeal message" style={{ height: 120, paddingTop: 12, textAlignVertical: 'top' }} /></View>)}
    </Page>
  );
}
