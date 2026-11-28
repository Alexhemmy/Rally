/** Your age - Rally design (screen 133) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { DateFields, ageOf, DMY } from '@/components/DateFields';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';

export default function YourAge() {
  const { colors } = useTheme();
  const router = useRouter();
  const [v, setV] = useState<DMY>({ d: '', m: 0, y: '' }); const [busy, setBusy] = useState(false);
  const age = ageOf(v);
  async function go() {
    if (age === null) return;
    setBusy(true);
    try {
      const iso = `${v.y}-${String(v.m + 1).padStart(2, '0')}-${String(v.d).padStart(2, '0')}`;
      await api('/api/users/me/birthdate', { method: 'PUT', body: JSON.stringify({ birthDate: iso }) }); // TODO(api)
      router.replace(age < 18 ? '/teens/guardian' : '/onboarding' as any);
    } catch (e: any) { Alert.alert('Birthday', e.message || 'Could not save.'); } finally { setBusy(false); }
  }
  return (
    <Page title="Your age" footer={<Footer label="Continue" onPress={go} loading={busy} disabled={age === null || age < 13} />}>
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 14 }}>When is your birthday?</Text>
      <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 20 }}>We use this to give you the right protections. It is never shown on your profile.</Text>
      <DateFields value={v} onChange={setV} />
      <View style={{ marginTop: 16, gap: 10 }}>
        {age !== null && age >= 13 && age < 18 && <Note icon="shield-checkmark-outline" tone="teal">You are {age}. Rally will set up Safe mode so you can enjoy it with extra protection.</Note>}
        {age !== null && age < 13 && <Note icon="alert-circle-outline" tone="gold">You must be 13 or older to use Rally.</Note>}
        <Note icon="lock-closed-outline" tone="mute">You must be 13 or older to use Rally. We cannot change your birthday later without help from support.</Note>
      </View>
    </Page>
  );
}
