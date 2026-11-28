/** Happy 18th - Rally design (screen 139) */
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { HeroTile } from '@/components/onboarding/Kit';
import { Footer, Group, Row, Note } from '@/components/studio/Kit';
import { InfoRow } from '@/components/onboarding/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function Turned18() {
  const { colors } = useTheme();
  const router = useRouter();
  const me = useApi<any>('/api/auth/me');
  const n = (me.data?.user || me.data)?.displayName?.split(' ')[0] || '';
  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <HeroTile icon="sparkles" />
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '800', textAlign: 'center' }}>Happy 18th{n ? `, ${n}` : ''}!</Text>
      <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>Safe mode is now off. Here is what changes. You can keep any of it.</Text>
      <View style={{ gap: 10, marginTop: 22 }}>
        <InfoRow title="Rivalry and Call-Outs available" trailing="Opt-in" done />
        <InfoRow title="Cash gifting available" trailing="Verify ID" done />
        <InfoRow title="You set your own limits" trailing="Review" done />
      </View>
      <View style={{ marginTop: 14 }}><Note icon="information-circle-outline" tone="mute">Your parent is unlinked and no longer sees your account.</Note></View>
      <View style={{ height: 20 }} />
      <Footer label="Review my settings" onPress={() => router.replace('/privacy-safety' as any)} link="Keep Safe mode on" onLink={() => router.replace('/home' as any)} />
    </Screen>
  );
}
