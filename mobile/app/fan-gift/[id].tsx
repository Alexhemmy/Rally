/** Accept or decline a Fan Gift - Rally design (screen 185) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';
import { useState } from 'react';

export default function AcceptFanGift() {
  const { colors } = useTheme(); const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/fan-gifts/${id}`); // TODO(api): { gift:{fromName,giftName,tokens,message,hoursLeft} }
  const g = q.data?.gift || q.data || {}; const [busy, setBusy] = useState(false);
  async function decide(accept: boolean) {
    setBusy(true); const r = await act(`/api/fan-gifts/${id}/${accept ? 'accept' : 'decline'}`, 'POST', undefined, 'Fan Gift'); setBusy(false);
    if (r !== undefined) router.replace((accept ? '/gifted-tokens' : { pathname: '/fan-gift/recovered', params: { id } }) as any);
  }
  return (
    <Page title="Fan Gift" footer={<Footer label="Accept Gift" onPress={() => decide(true)} loading={busy} link="Decline and return Tokens" onLink={() => decide(false)} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ alignItems: 'center', paddingTop: 28 }}>
          <View style={{ width: 86, height: 86, borderRadius: 28, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="gift-outline" size={42} color={colors.onPrimary} /></View>
          <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 25, fontWeight: '900', marginTop: 18, textAlign: 'center' }}>{g.fromName || 'Someone'} sent you a Gift</Text>
          <Text style={{ color: colors.mute, fontSize: 15, marginTop: 6 }}>{[g.giftName, g.tokens != null ? `${g.tokens} Tokens` : ''].filter(Boolean).join(' · ')}</Text>
        </View>
        {!!g.message && <View style={{ padding: 16, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 22 }}><Text style={{ color: colors.mute, fontSize: 12.5 }}>Message</Text><Text style={{ color: colors.text, fontSize: 15.5, marginTop: 2 }}>{g.message}</Text></View>}
        <View style={{ marginTop: 12 }}><Note icon="time-outline" tone="teal">You have {g.hoursLeft ?? 72} hours. After that the Tokens return to {g.fromName || 'the sender'}.</Note></View>
      </>)}
    </Page>
  );
}
