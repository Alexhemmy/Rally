/** Award custom badge - Rally design (screen 224). ?handle=&name=&meta= */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';

const BADGES: { id: string; label: string; icon: any; g: [string, string] }[] = [{ id: 'day_one', label: 'Day one', icon: 'star', g: ['#FFB429', '#FF5468'] }, { id: 'friend', label: 'Choir friend', icon: 'heart', g: ['#33D6B5', '#4D7CFF'] }, { id: 'top_voice', label: 'Top voice', icon: 'ribbon', g: ['#8B7BFF', '#FF5468'] }];
export default function AwardBadge() {
  const { colors } = useTheme(); const router = useRouter();
  const { handle, name, meta } = useLocalSearchParams<{ handle: string; name?: string; meta?: string }>();
  const [sel, setSel] = useState('day_one'); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act('/api/favorites/me/badges/award', 'POST', { toHandle: handle, badgeId: sel, note: note.trim() || undefined }, 'Badge'); setBusy(false); if (r !== undefined) Alert.alert('Awarded', `${name || 'Your supporter'} will be told.`, [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Award badge" footer={<Footer label="Award badge" onPress={go} loading={busy} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}><Initials name={name || handle || ''} size={44} /><View><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{name || handle}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{meta || 'Supporter'}</Text></View></View>
      <Cap>Choose badge</Cap>
      <View style={{ flexDirection: 'row', gap: 10 }} accessibilityRole="radiogroup">{BADGES.map((b) => { const on = sel === b.id; return (
        <Pressable key={b.id} onPress={() => setSel(b.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={b.label} style={{ flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 18, backgroundColor: colors.panel, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, gap: 8 }}>
          <LinearGradient colors={b.g} style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={b.icon} size={24} color="#fff" /></LinearGradient><Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '700' }}>{b.label}</Text></Pressable>); })}</View>
      <View style={{ marginTop: 16 }}><TextField label="Note (optional)" value={note} onChangeText={setNote} maxLength={80} placeholder="Thank you for 6 months of Sundays" /></View>
    </Page>
  );
}
