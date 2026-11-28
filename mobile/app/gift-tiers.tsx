/** Gift motion tiers - Rally design (screen 261) */
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Page, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { tierFor } from '@/lib/motionPrefs';

const ART: [string, string][] = [['#33D6B5', '#4D7CFF'], ['#FFB429', '#FF5468'], ['#8B7BFF', '#FF5468'], ['#E8700B', '#8A2A00']];
export default function GiftTiers() {
  const { colors } = useTheme();
  return (
    <Page title="Gift motion tiers">
      <View style={{ gap: 10, marginTop: 10 }}>
        {[10, 50, 200, 800].map((n, i) => { const t = tierFor(n); return (
          <View key={n} accessible accessibilityLabel={`${t.label}. ${t.body}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <LinearGradient colors={ART[i]} style={{ width: 56, height: 56, borderRadius: 16 }} />
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16.5, fontWeight: '800' }}>{t.label}</Text><Text style={{ color: colors.mute, fontSize: 13, marginTop: 1 }}>{t.body}</Text></View>
          </View>); })}
      </View>
      <Note>Animation size never changes comment order or rank. Fans can turn sound and bursts off.</Note>
    </Page>
  );
}
