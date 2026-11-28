/** Pin a fan message - Rally design (screen 225). ?id=&name=&when=&text= */
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton } from '@/components/ui';
import { Initials } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';

export default function PinMessage() {
  const { colors } = useTheme(); const router = useRouter();
  const { id, name, when, text } = useLocalSearchParams<{ id: string; name?: string; when?: string; text?: string }>();
  const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act(`/api/messages/${id}/pin`, 'POST', { days: 7 }, 'Pin'); setBusy(false); if (r !== undefined) { Alert.alert('Pinned', `${name || 'The fan'} is told.`); router.back(); } } // TODO(api)
  return (
    <BottomSheet visible onClose={() => router.back()}>
      <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 21, fontWeight: '900' }}>Pin this message</Text>
        <View style={{ padding: 14, borderRadius: 18, backgroundColor: colors.panel2, borderWidth: 1, borderColor: colors.line, marginTop: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Initials name={name || ''} size={36} /><View><Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{name}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{when}</Text></View></View>
          <Text style={{ color: colors.text, fontSize: 15, lineHeight: 21, marginTop: 8 }}>{text}</Text>
        </View>
        <Text style={{ color: colors.mute, fontSize: 13, marginVertical: 12 }}>It shows at the top of your page for 7 days. {name ? `${name.split(' ')[0]} is told.` : 'The fan is told.'}</Text>
        <GradientButton label="Pin for 7 days" onPress={go} loading={busy} fullWidth />
      </View>
    </BottomSheet>
  );
}
