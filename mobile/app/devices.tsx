/** Devices - Rally design (screen 152). Uses the existing revoke-all call. */
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { setToken } from '@/lib/session';
import { useApi } from '@/lib/useApi';

export default function Devices() {
  const { colors } = useTheme();
  const q = useApi<{ sessions: any[] }>('/api/security/sessions'); // TODO(api)
  const list = q.data?.sessions || [];
  async function out(id: string) { try { await api(`/api/security/sessions/${id}/revoke`, { method: 'POST' }); q.reload(); } catch (e: any) { Alert.alert('Log out', e.message || 'Try again.'); } }
  async function all() { try { const r = await api<{ token: string }>('/api/security/sessions/revoke-all', { method: 'POST' }); setToken(r.token); q.reload(); } catch (e: any) { Alert.alert('Log out', e.message || 'Try again.'); } }
  return (
    <Page title="Devices" footer={<Footer label="Log out of all other devices" onPress={all} disabled={list.length < 2} />} onRefresh={q.reload} refreshing={q.loading}>
      <Text style={{ color: colors.mute, fontSize: 14, marginVertical: 12 }}>You are logged in on these devices.</Text>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !list.length ? <EmptyState icon="phone-portrait-outline" title="No other devices" body="This device is your only active session." /> : list.map((s) => (
        <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66 }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={/windows|mac|chrome|web/i.test(s.name || '') ? 'globe-outline' : 'phone-portrait-outline'} size={20} color={colors.gold} /></View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>{s.name}{s.current ? ' · This device' : ''}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{[s.place, s.current ? 'Active now' : s.lastActive].filter(Boolean).join(' · ')}</Text></View>
          {s.current ? <View style={{ paddingHorizontal: 8, height: 22, borderRadius: 11, backgroundColor: colors.teal + '26', justifyContent: 'center' }}><Text style={{ color: colors.teal, fontSize: 10, fontWeight: '900' }}>CURRENT</Text></View> : <Text onPress={() => out(s.id)} accessibilityRole="button" style={{ color: colors.text, fontSize: 13, fontWeight: '700', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.panel2, overflow: 'hidden' }}>Log out</Text>}
        </View>))}
      <View style={{ marginTop: 14 }}><Note icon="warning-outline" tone="gold">See one you do not recognise? Log it out and change your password.</Note></View>
    </Page>
  );
}
