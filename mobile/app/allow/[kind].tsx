/** Permission pre-prompts: camera, microphone, contacts - Rally design (screens 252 to 254). Asks for the OS permission only after the user taps Allow. */
import { useState } from 'react';
import { Alert, Linking, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';
import * as Contacts from 'expo-contacts';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { Pressable } from 'react-native';

const COPY: Record<string, { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; cta: string; name: string }> = {
  camera: { icon: 'camera-outline', title: 'Allow camera', body: 'Rally needs your camera to record Moments and scan QR codes.', cta: 'Allow camera', name: 'camera' },
  microphone: { icon: 'mic-outline', title: 'Allow microphone', body: 'Needed to record sound and go live. We never listen in the background.', cta: 'Allow microphone', name: 'microphone' },
  contacts: { icon: 'people-outline', title: 'Find people you know', body: 'We match phone numbers on your device to find Favorites you may like. We do not store your contacts.', cta: 'Allow contacts', name: 'contacts' },
};
export default function Allow() {
  const { colors } = useTheme(); const router = useRouter(); const { kind, next } = useLocalSearchParams<{ kind: string; next?: string }>();
  const c = COPY[String(kind)] || COPY.camera; const [busy, setBusy] = useState(false);
  const done = () => (next ? router.replace(next as any) : router.back());
  async function allow() {
    setBusy(true);
    try {
      let granted = false, canAsk = true;
      if (kind === 'camera') { const r = await Camera.requestCameraPermissionsAsync(); granted = r.granted; canAsk = r.canAskAgain; }
      else if (kind === 'microphone') { const r = await Camera.requestMicrophonePermissionsAsync(); granted = r.granted; canAsk = r.canAskAgain; }
      else { const r = await Contacts.requestPermissionsAsync(); granted = r.granted; canAsk = r.canAskAgain; /* TODO(api): hash numbers on device and POST to /api/discover/contacts-match; never upload raw contacts */ }
      if (granted) done();
      else if (!canAsk) Alert.alert(`${c.title}`, 'Allow it in your phone Settings to use this.', [{ text: 'Open Settings', onPress: () => Linking.openSettings() }, { text: 'Not now', style: 'cancel', onPress: done }]);
      else done();
    } finally { setBusy(false); }
  }
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', paddingTop: 90, paddingHorizontal: 28 }}>
        <View style={{ width: 86, height: 86, borderRadius: 28, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={c.icon} size={42} color={colors.onTeal} /></View>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 20, textAlign: 'center' }}>{c.title}</Text>
        <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>{c.body}</Text>
      </View>
      <View style={{ paddingHorizontal: 18, paddingBottom: 14 }}>
        <GradientButton label={c.cta} onPress={allow} loading={busy} fullWidth />
        <Pressable onPress={done} accessibilityRole="button" style={{ height: 46, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.mute, fontSize: 15, fontWeight: '600' }}>Not now</Text></Pressable>
      </View>
    </Screen>
  );
}
