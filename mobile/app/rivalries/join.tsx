/** Join the Rivalry? - Rally design (screen 114). Opt-in, never for under 18s. */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { GradientButton, Note } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';

const HEAT = [['friendly', 'Friendly', 'Light banter'], ['spicy', 'Spicy', 'Cheeky jabs'], ['fierce', 'Fierce', 'Full contest']] as const;

export default function JoinRivalry() {
  const { colors } = useTheme();
  const router = useRouter();
  const [heat, setHeat] = useState<string>('friendly'); const [busy, setBusy] = useState(false);
  async function join() {
    setBusy(true);
    try { await api('/api/rivalries/opt-in', { method: 'POST', body: JSON.stringify({ heat }) }); router.back(); } // TODO(api)
    catch (e: any) { Alert.alert('Rivalry', e.message || 'Could not join.'); } finally { setBusy(false); }
  }
  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} accessibilityLabel="Close" style={{ flex: 1 }} />
      <View style={{ backgroundColor: colors.panel, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18, borderWidth: 1, borderColor: colors.line }}>
        <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: 14 }} />
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 24, fontWeight: '800' }}>Join the Rivalry?</Text>
        <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, marginTop: 6 }}>Rivalry is playful competition between fandoms. It is opt-in and you can leave any time.</Text>
        <Text style={{ color: colors.mute, fontSize: 11, fontWeight: '700', letterSpacing: 0.7, marginTop: 18, marginBottom: 8 }}>HOW HEATED?</Text>
        <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
          {HEAT.map(([k, t, b]) => { const on = heat === k; return (
            <Pressable key={k} onPress={() => setHeat(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 16, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '14' : colors.panel2 }}>
              <Text style={{ color: on ? colors.gold : colors.text, fontSize: 14.5, fontWeight: '800' }}>{t}</Text><Text style={{ color: colors.mute, fontSize: 12, marginTop: 2 }}>{b}</Text>
            </Pressable>); })}
        </View>
        <View style={{ marginTop: 14 }}><Note>No threats, slurs or pile-ons. Call-Outs follow the same rules as any public post. Under 18s cannot join.</Note></View>
        <View style={{ marginTop: 14 }}><GradientButton label="Join Rivalry" onPress={join} loading={busy} fullWidth /></View>
        <Pressable onPress={() => router.back()} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button"><Text style={{ color: colors.mute, fontSize: 15, fontWeight: '600' }}>Not now</Text></Pressable>
      </View>
    </Screen>
  );
}
