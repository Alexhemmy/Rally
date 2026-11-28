/** Moderation - Rally design (screen 102) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Pills, Loading, Failed, Note } from '@/components/studio/Kit';
import { EmptyState, GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

type Item = { id: string; author: string; where: string; text: string; reason?: string };

export default function Moderation() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<'held' | 'reported' | 'blocked'>('held');
  const q = useApi<{ items: Item[]; counts?: Record<string, number> }>(`/api/favorites/me/moderation?tab=${tab}`); // TODO(api)
  const items = q.data?.items || [];
  const held = q.data?.counts?.held;

  async function act(id: string, action: 'approve' | 'delete' | 'block') {
    try { await api(`/api/favorites/me/moderation/${id}/${action}`, { method: 'POST' }); q.reload(); }
    catch (e: any) { Alert.alert('Moderation', e.message || 'Could not update.'); }
  }

  return (
    <Page title="Moderation" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Pills value={tab} onChange={setTab} options={[{ value: 'held', label: held ? `Held ${held}` : 'Held' }, { value: 'reported', label: 'Reported' }, { value: 'blocked', label: 'Blocked words' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !items.length ? <EmptyState icon="shield-checkmark-outline" title="All clear" body="Nothing is waiting for your review." /> : items.map((m) => (
        <View key={m.id} style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <Text style={{ color: colors.mute, fontSize: 12.5 }}>{m.author} · on {m.where}</Text>
          <Text style={{ color: colors.text, fontSize: 15.5, lineHeight: 22, marginTop: 4 }}>{m.text}</Text>
          {!!m.reason && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }}><Ionicons name="warning-outline" size={14} color={colors.coral} /><Text style={{ color: colors.coral, fontSize: 12.5, fontWeight: '600' }}>{m.reason}</Text></View>}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <GradientButton label="Approve" size="sm" variant="secondary" onPress={() => act(m.id, 'approve')} />
            <GradientButton label="Delete" size="sm" variant="danger" onPress={() => act(m.id, 'delete')} />
            <GradientButton label="Block" size="sm" variant="secondary" onPress={() => act(m.id, 'block')} />
          </View>
        </View>
      ))}
      <View style={{ marginTop: 14 }}><Note>Held comments are only visible to their author and you. Rally also reviews serious reports.</Note></View>
    </Page>
  );
}
