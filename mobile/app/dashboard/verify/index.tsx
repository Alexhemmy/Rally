/** Verification - Rally design (screen 89). Keeps POST /api/providers/kyc/start. */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Page, Group, Row, Footer, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import { useHaptics } from '@/hooks/useHaptics';

type Step = { id: string; title: string; body: string; status: 'done' | 'current' | 'todo' };
const DEFAULT_STEPS: Step[] = [
  { id: 'phone', title: 'Phone number', body: 'Confirmed', status: 'done' },
  { id: 'id', title: 'Government ID', body: 'Upload a clear photo of your NIN slip, passport or driver\'s licence.', status: 'current' },
  { id: 'selfie', title: 'Selfie check', body: 'A short video to match your face to your ID.', status: 'todo' },
  { id: 'review', title: 'Review', body: 'Usually done within 24 hours. We will notify you.', status: 'todo' },
];

export default function Verify() {
  const { colors } = useTheme();
  const { impact } = useHaptics();
  const [busy, setBusy] = useState(false);
  const st = useApi<{ steps?: Step[] }>('/api/providers/kyc/status'); // TODO(api)
  const steps = st.data?.steps ?? DEFAULT_STEPS;

  async function start() {
    setBusy(true); impact('medium');
    try {
      const r = await api<{ session: any }>('/api/providers/kyc/start', { method: 'POST' });
      const url = r.session?.url || r.session?.redirectUrl;
      if (url) await Linking.openURL(url);
      impact('success'); st.reload();
    } catch (e: any) { Alert.alert('Verification', e.message || 'Could not start verification.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Verification" footer={<Footer label="Continue" onPress={start} loading={busy} />}>
      <Text style={{ color: colors.text, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 14 }}>Verify before you cash out</Text>
      <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, marginTop: 8 }}>This keeps fans and payouts safe. It takes about 5 minutes.</Text>
      <View style={{ marginTop: 20, gap: 4 }}>
        {steps.map((s, i) => (
          <View key={s.id} style={{ flexDirection: 'row', gap: 14, paddingVertical: 10 }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: s.status === 'done' ? colors.teal : 'transparent', borderWidth: s.status === 'done' ? 0 : 2, borderColor: s.status === 'current' ? colors.gold : colors.line }}>
              {s.status === 'done' ? <Ionicons name="checkmark" size={16} color={colors.onTeal} /> : <Text style={{ color: s.status === 'current' ? colors.gold : colors.dim, fontSize: 13, fontWeight: '800' }}>{i + 1}</Text>}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{s.title}</Text>
              <Text style={{ color: colors.mute, fontSize: 13.5, lineHeight: 19, marginTop: 2 }}>{s.body}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 14 }}><Group><Row icon="camera-outline" title="Upload ID photo" body="JPG or PNG, up to 10 MB" onPress={start} last /></Group></View>
      <View style={{ marginTop: 14 }}><Note icon="lock-closed-outline">Your ID is encrypted, used only for verification and never shown on your page.</Note></View>
    </Page>
  );
}
