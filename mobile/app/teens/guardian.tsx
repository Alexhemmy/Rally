/** Parent or guardian - Rally design (screen 134) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';

export default function Guardian() {
  const { colors } = useTheme();
  const router = useRouter();
  const [phone, setPhone] = useState(''); const [name, setName] = useState(''); const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true);
    try {
      const r = await api<any>('/api/guardian/requests', { method: 'POST', body: JSON.stringify({ phone: '+234' + phone.replace(/\D/g, '').replace(/^0/, ''), name: name.trim() }) }); // TODO(api)
      router.replace({ pathname: '/teens/waiting', params: { id: r?.request?.id || r?.id || '', name: name.trim(), phone: '+234' + phone.replace(/\D/g, '').replace(/^0/, ''), code: r?.code || '' } } as any);
    } catch (e: any) { Alert.alert('Request', e.message || 'Could not send.'); } finally { setBusy(false); }
  }
  return (
    <Page title="Parent or guardian" footer={<Footer label="Send request" onPress={send} loading={busy} disabled={phone.replace(/\D/g, '').length < 10 || !name.trim()} link="Skip and browse only" onLink={() => router.replace('/onboarding' as any)} />}>
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 14 }}>Add a parent or guardian</Text>
      <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 20 }}>They approve your account and any spending limit. They cannot read your messages.</Text>
      <TextField label="Their phone number" value={phone} onChangeText={(t) => setPhone(t.replace(/[^\d ]/g, ''))} keyboardType="phone-pad" placeholder="802 555 0199" left={<Text style={{ color: colors.text, fontWeight: '700' }}>NG  +234</Text>} />
      <TextField label="Their name" value={name} onChangeText={setName} autoCapitalize="words" placeholder="Mrs. Okafor" />
      <Note icon="phone-portrait-outline" tone="mute">We send them a link and a code. Until they confirm, you can browse but not buy Tokens or send Gifts.</Note>
    </Page>
  );
}
