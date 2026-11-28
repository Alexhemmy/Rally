/** Blocked and muted - Rally design (screen 113) */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Page, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar, EmptyState, Segmented, TextField, GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Blocked() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<'accounts' | 'words'>('accounts');
  const q = useApi<{ accounts: any[]; words: string[] }>('/api/users/me/blocks'); // TODO(api)
  const [word, setWord] = useState('');

  async function undo(a: any) { try { await api(`/api/users/me/blocks/${a.id}`, { method: 'DELETE' }); q.reload(); } catch (e: any) { Alert.alert('Could not update', e.message); } }
  async function addWord() { const w = word.trim(); if (!w) return; try { await api('/api/users/me/blocks/words', { method: 'POST', body: JSON.stringify({ word: w }) }); setWord(''); q.reload(); } catch (e: any) { Alert.alert('Could not add', e.message); } }
  async function delWord(w: string) { try { await api('/api/users/me/blocks/words/' + encodeURIComponent(w), { method: 'DELETE' }); q.reload(); } catch {} }

  return (
    <Page title="Blocked and muted" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Segmented value={tab} onChange={setTab} options={[{ value: 'accounts', label: 'Accounts' }, { value: 'words', label: 'Words' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : tab === 'accounts' ? (
        !(q.data?.accounts || []).length ? <EmptyState icon="ban-outline" title="Nobody blocked or muted" body="Accounts you block or mute appear here." /> : q.data!.accounts.map((a) => (
          <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}>
            <Avatar name={a.name} size={42} />
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{a.name}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{a.status}</Text></View>
            <Pressable onPress={() => undo(a)} accessibilityRole="button" style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: colors.panel2, justifyContent: 'center' }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>{a.kind === 'mute' ? 'Unmute' : 'Unblock'}</Text></Pressable>
          </View>))
      ) : (
        <>
          <TextField value={word} onChangeText={setWord} placeholder="Add a word or phrase" autoCapitalize="none" onSubmitEditing={addWord} returnKeyType="done" />
          <GradientButton label="Mute word" size="sm" onPress={addWord} disabled={!word.trim()} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            {(q.data?.words || []).map((w) => <Pressable key={w} onPress={() => delWord(w)} accessibilityLabel={`Remove ${w}`} style={{ paddingHorizontal: 12, height: 34, borderRadius: 17, backgroundColor: colors.panel2, justifyContent: 'center' }}><Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '600' }}>{w}  ×</Text></Pressable>)}
          </View>
        </>
      )}
      <View style={{ marginTop: 18 }}><Note icon="ban-outline" tone="mute">Blocked accounts cannot see your profile, message you or reply to you. They are not told.</Note></View>
    </Page>
  );
}
