/** New Face-Off - Rally design (screen 141) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect as useBanterEffect } from 'react';
import { storage as banterStore } from '@/lib/storage';
import { Page, Cap, Pills, Footer, Note } from '@/components/studio/Kit';
import { Avatar, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';

export default function NewFaceOff() {
  const { colors } = useTheme();
  const router = useRouter();
  useBanterEffect(() => { banterStore.getString('rally_banter_agreed').then((v) => { if (!v) router.push({ pathname: '/rivalries/conduct' } as any); }); }, []);
  const [q, setQ] = useState(''); const [res, setRes] = useState<any[]>([]); const [opp, setOpp] = useState<any>(null);
  const [topic, setTopic] = useState(''); const [len, setLen] = useState('72'); const [heat, setHeat] = useState('spicy'); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.trim().length < 2 || opp) { setRes([]); return; } const t = setTimeout(() => api<any>('/api/discover/search?q=' + encodeURIComponent(q.trim())).then((r) => setRes((r.favorites || []).slice(0, 4))).catch(() => {}), 300); return () => clearTimeout(t); }, [q, opp]);
  async function send() {
    setBusy(true);
    try { await api('/api/rivalries/faceoffs', { method: 'POST', body: JSON.stringify({ opponentHandle: opp.handle, topic: topic.trim(), hours: Number(len), heat }) }); Alert.alert('Challenge sent', `${opp.displayName} has ${len === '24' ? '24 hours' : 'a day'} to accept.`, [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
    catch (e: any) { Alert.alert('Face-Off', e.message || 'Could not send.'); } finally { setBusy(false); }
  }
  return (
    <Page title="New Face-Off" footer={<Footer label="Send challenge" onPress={send} loading={busy} disabled={!opp || !topic.trim()} />}>
      <View style={{ marginTop: 10 }}>
        {opp ? (
          <Pressable onPress={() => { setOpp(null); setQ(''); }} accessibilityRole="button" accessibilityLabel="Change opponent" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <Avatar name={opp.displayName} uri={opp.avatarUrl || undefined} size={44} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>You vs {opp.displayName}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>Tap to change</Text></View>
          </Pressable>
        ) : (
          <>
            <TextField label="Opponent" value={q} onChangeText={setQ} placeholder="Search a Favorite" autoCapitalize="none" />
            {res.map((f) => <Pressable key={f.handle} onPress={() => setOpp(f)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 56 }}><Avatar name={f.displayName} uri={f.avatarUrl || undefined} size={36} /><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '600' }}>{f.displayName}</Text></Pressable>)}
          </>
        )}
      </View>
      <View style={{ marginTop: 14 }}><TextField label="Topic" value={topic} onChangeText={setTopic} maxLength={80} placeholder="Best Sunday choir harmony" /></View>
      <Cap>How long?</Cap>
      <Pills value={len} onChange={setLen} options={[{ value: '24', label: '24 hours' }, { value: '72', label: '3 days' }, { value: '168', label: '7 days' }]} />
      <Cap>Heat</Cap>
      <Pills value={heat} onChange={setHeat} options={[{ value: 'friendly', label: 'Friendly' }, { value: 'spicy', label: 'Spicy' }, { value: 'fierce', label: 'Fierce' }]} />
      <View style={{ marginTop: 16 }}><Note>Fans vote for free. Gifts never count as votes. {opp?.displayName?.split(' ')[0] || 'Your opponent'} must accept before it starts.</Note></View>
    </Page>
  );
}
