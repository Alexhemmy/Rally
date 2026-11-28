/** Waiting for parent - Rally design (screen 135) */
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { HeroTile } from '@/components/onboarding/Kit';
import { Footer, Group, Row, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';

export default function WaitingGuardian() {
  const { colors } = useTheme();
  const router = useRouter();
  const p = useLocalSearchParams<{ id?: string; name?: string; phone?: string; code?: string }>();
  const [st, setSt] = useState<any>({ status: 'pending', code: p.code, expiresAt: Date.now() + 48 * 3600e3 });
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (!p.id) return;
    const poll = () => api<any>(`/api/guardian/requests/${p.id}`).then((r) => { const x = r.request || r; setSt((c: any) => ({ ...c, ...x })); if (x.status === 'approved') router.replace('/onboarding' as any); }).catch(() => {}); // TODO(api)
    poll(); const t = setInterval(poll, 8000); return () => clearInterval(t);
  }, [p.id]);
  const left = Math.max(0, new Date(st.expiresAt).getTime() - now); const h = Math.floor(left / 3600e3), m = Math.floor((left % 3600e3) / 60e3);
  const mask = (s?: string) => (s ? s.replace(/(\+\d{3})(\d{3})(\d+)(\d{4})$/, '$1 $2 ••• $4') : '');
  async function resend() { try { await api(`/api/guardian/requests/${p.id}/resend`, { method: 'POST' }); Alert.alert('Sent', 'We sent the link again.'); } catch (e: any) { Alert.alert('Resend', e.message || 'Try again later.'); } }
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <View style={{ flex: 1 }}>
        <HeroTile icon="time-outline" />
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' }}>Waiting for {p.name || 'your guardian'}</Text>
        <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>We sent a link to {mask(p.phone)}. They have 48 hours to confirm.</Text>
        <View style={{ marginTop: 24 }}><Group>
          <Row title="Your code" right={<Text selectable style={{ color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: 4 }}>{st.code || '— — — —'}</Text>} />
          <Row title="Status" right={<Text style={{ color: colors.gold, fontWeight: '800' }}>{st.status === 'declined' ? 'Declined' : 'Pending'}</Text>} />
          <Row title="Expires in" value={`${h}h ${m}m`} last />
        </Group></View>
        <View style={{ marginTop: 14 }}><Note icon="information-circle-outline" tone="mute">You can browse Moments and follow Favorites meanwhile.</Note><Text onPress={() => router.replace('/onboarding' as any)} accessibilityRole="button" style={{ color: colors.gold, fontSize: 15, fontWeight: '700', textAlign: 'center', paddingVertical: 14 }}>Continue setting up my profile</Text></View>
      </View>
      <Footer label="Resend link" onPress={resend} link="Use a different number" onLink={() => router.replace('/teens/guardian' as any)} />
    </Screen>
  );
}
