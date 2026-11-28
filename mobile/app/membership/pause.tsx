/** Pause or cancel membership - Rally design (screen 194). ?handle= */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton } from '@/components/ui';
import { Radios } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function PauseMembership() {
  const { colors } = useTheme(); const router = useRouter(); const { handle, name } = useLocalSearchParams<{ handle: string; name?: string }>();
  const q = useApi<any>(`/api/fan-club/${handle}/membership`);
  const ends = q.data?.membership?.endsText;
  const [v, setV] = useState<'pause' | 'cancel'>('pause'); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act(`/api/fan-club/${handle}/membership/${v}`, 'POST', undefined, 'Membership'); setBusy(false); if (r !== undefined) { Alert.alert(v === 'pause' ? 'Paused' : 'Cancelled', v === 'pause' ? 'Your membership is paused for 1 month.' : 'Your membership will not renew.', [{ text: 'OK', onPress: () => router.dismissAll?.() ?? router.back() }]); } } // TODO(api)
  return (
    <BottomSheet visible onClose={() => router.back()}>
      <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 21, fontWeight: '900' }}>Leave {name ? `${name}'s` : 'this'} Fan Club?</Text>
        <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 8 }}>You keep access{ends ? ` until ${ends}` : ' until the end of this period'}. No refund for the days left.</Text>
        <Radios value={v} onChange={setV} options={[{ value: 'pause', label: 'Pause for 1 month' }, { value: 'cancel', label: 'Cancel membership' }]} />
        <View style={{ marginTop: 12, gap: 8 }}>
          <GradientButton label={v === 'pause' ? 'Pause membership' : 'Cancel membership'} onPress={go} loading={busy} variant={v === 'cancel' ? 'danger' : 'primary'} fullWidth />
          <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>Keep membership</Text></Pressable>
        </View>
      </View>
    </BottomSheet>
  );
}
