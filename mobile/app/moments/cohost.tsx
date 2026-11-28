/** Co-host a Moment: invite and split - Rally design (screen 227). ?momentId=&handle=&name=&role= */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Note, Pills } from '@/components/studio/Kit';
import { Badge, Initials } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';

export default function CoHost() {
  const { colors } = useTheme(); const router = useRouter();
  const { momentId, handle, name } = useLocalSearchParams<{ momentId?: string; handle?: string; name?: string }>();
  const [split, setSplit] = useState('50'); const [custom, setCustom] = useState('40'); const [busy, setBusy] = useState(false);
  const mine = split === 'custom' ? Number(custom) : Number(split);
  async function go() { setBusy(true); const r = await act('/api/moments/cohost', 'POST', { momentId, handle, mySharePct: mine }, 'Co-host'); setBusy(false); if (r !== undefined) Alert.alert('Invite sent', `${name || 'Your co-host'} must agree before it posts.`, [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Co-host a Moment" footer={<Footer label="Send invite" onPress={go} loading={busy} disabled={!(mine > 0 && mine < 100)} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}><Initials name={name || handle || ''} size={44} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{name || handle}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>Invited as co-host</Text></View><Badge label="Waiting" tone="gold" /></View>
      <Cap>Split Gifts from this Moment</Cap>
      <Pills value={split} onChange={setSplit} options={[{ value: '70', label: '70 / 30' }, { value: '50', label: '50 / 50' }, { value: 'custom', label: 'Custom' }]} />
      {split === 'custom' && <View style={{ marginTop: 12 }}><TextField label="Your share (%)" value={custom} onChangeText={(t) => setCustom(t.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" /></View>}
      <View style={{ marginTop: 12 }}><Note icon="gift-outline" tone="teal">You each get your share of Gift Points. Both of you must agree before it posts.</Note></View>
    </Page>
  );
}
