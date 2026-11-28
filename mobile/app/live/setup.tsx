/** Go live setup - Rally design (screen 97) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Page, Pills, Cap, Group, Row, ToggleRow, Footer } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';

const GOALS = [0, 1000, 5000, 10000];

export default function GoLiveSetup() {
  const { colors } = useTheme();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [aud, setAud] = useState<'everyone' | 'followers' | 'club'>('everyone');
  const [gifts, setGifts] = useState(true); const [slow, setSlow] = useState(false);
  const [goal, setGoal] = useState(5000);
  const [busy, setBusy] = useState(false);

  async function start() {
    setBusy(true);
    try {
      // TODO(api): create endpoint is assumed; /api/live/:id/start exists
      const r: any = await api('/api/live', { method: 'POST', body: JSON.stringify({ title: title.trim(), audience: aud, allowGifts: gifts, giftGoal: goal || null, slowMode: slow }) });
      const id = r?.session?.id || r?.id;
      await api(`/api/live/${id}/start`, { method: 'POST' });
      router.replace({ pathname: '/live/host', params: { id } } as any);
    } catch (e: any) { Alert.alert('Go live', e.message || 'Could not start the session.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Go live" footer={<Footer label="Go live now" onPress={start} loading={busy} disabled={!title.trim()} />}>
      <LinearGradient colors={[colors.violet, colors.gold2] as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: 150, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginTop: 8, marginBottom: 16, opacity: 0.9 }}>
        <Ionicons name="camera" size={30} color="#fff" />
      </LinearGradient>
      <TextField label="Title" value={title} onChangeText={setTitle} maxLength={60} placeholder="Sunday rehearsal and Q and A" />
      <Cap>Who can watch</Cap>
      <Pills value={aud} onChange={setAud} options={[{ value: 'everyone', label: 'Everyone' }, { value: 'followers', label: 'Followers' }, { value: 'club', label: 'Fan Club' }]} />
      <View style={{ marginTop: 16 }}>
        <Group>
          <ToggleRow icon="gift-outline" title="Allow Gifts" value={gifts} onChange={setGifts} />
          <Row icon="trophy-outline" title="Set a Gift goal" value={goal ? `${goal.toLocaleString()} Gifts` : 'None'} onPress={() => setGoal(GOALS[(GOALS.indexOf(goal) + 1) % GOALS.length])} />
          <Row icon="calendar-outline" title="Schedule for later" value="Now" onPress={() => Alert.alert('Schedule', 'Scheduling arrives with the Live update.')} />
          <ToggleRow icon="shield-checkmark-outline" title="Slow mode in chat" value={slow} onChange={setSlow} last />
        </Group>
      </View>
    </Page>
  );
}
