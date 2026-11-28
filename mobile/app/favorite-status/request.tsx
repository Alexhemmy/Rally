/** Request Favorite status - Rally design (screen 179). Draft is kept on the device. */
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { storage } from '@/lib/storage';

const KEY = 'rally_favorite_request';
export default function RequestFavoriteStatus() {
  const router = useRouter(); const { colors } = useTheme();
  const [f, setF] = useState({ role: '', pitch: '', samples: '', vouch: '' }); const [busy, setBusy] = useState(false); const [saved, setSaved] = useState(false);
  useEffect(() => { storage.getString(KEY).then((v) => { if (v) try { setF(JSON.parse(v)); setSaved(true); } catch {} }); }, []);
  const set = (k: keyof typeof f) => (t: string) => { const n = { ...f, [k]: t }; setF(n); storage.setString(KEY, JSON.stringify(n)); setSaved(true); };
  const words = f.pitch.trim() ? f.pitch.trim().split(/\s+/).length : 0;
  const links = f.samples.split(/[\s,]+/).filter((x) => /^https?:\/\//i.test(x));
  const ok = !!f.role.trim() && words > 0 && words <= 200 && links.length > 0;
  async function submit() {
    setBusy(true);
    const r = await act('/api/favorite-requests', 'POST', { role: f.role.trim(), pitch: f.pitch.trim(), sampleLinks: links, vouchers: f.vouch.split(',').map((x) => x.trim()).filter(Boolean) }, 'Request'); // TODO(api)
    setBusy(false);
    if (r !== undefined) { await storage.remove(KEY); router.replace('/favorite-status/review' as any); }
  }
  return (
    <Page title="Request Favorite status" footer={<Footer label="Submit request" onPress={submit} loading={busy} disabled={!ok} link={saved ? 'Saved as a draft' : undefined} onLink={() => Alert.alert('Draft', 'Your answers are saved on this phone as you type.')} />}>
      <Text style={{ color: colors.mute, fontSize: 14, marginTop: 8, marginBottom: 14 }}>Tell reviewers who you are. Takes about 5 minutes.</Text>
      <TextField label="What you do" value={f.role} onChangeText={set('role')} maxLength={60} placeholder="Gospel singer and choir director" />
      <TextField label={`Your pitch (${words}/200 words)`} value={f.pitch} onChangeText={set('pitch')} multiline placeholder="What do you make, and who is it for?" error={words > 200 ? 'Keep it under 200 words.' : undefined} style={{ height: 110, paddingTop: 12, textAlignVertical: 'top' }} />
      <TextField label="Sample work (links)" value={f.samples} onChangeText={set('samples')} autoCapitalize="none" multiline hint={links.length ? `${links.length} link${links.length > 1 ? 's' : ''} added` : 'Paste links starting with https://'} style={{ height: 80, paddingTop: 12, textAlignVertical: 'top' }} />
      <TextField label="Who can vouch for you" value={f.vouch} onChangeText={set('vouch')} placeholder="Names or @handles, separated by commas" />
      <Note>Reviewers never see your Gift history. Money does not decide who becomes a Favorite.</Note>
    </Page>
  );
}
