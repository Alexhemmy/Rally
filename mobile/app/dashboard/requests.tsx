/** Requests and orders - Rally design (screen 100) */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Page, Pills, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar, EmptyState, GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

type Order = { id: string; title: string; buyer: string; due?: string; priceNgn: number; note?: string };

export default function Requests() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<'new' | 'progress' | 'done'>('new');
  const q = useApi<{ items: Order[]; counts?: Record<string, number> }>(`/api/favorites/me/orders?status=${tab}`); // TODO(api)
  const items = q.data?.items || [];
  const c = q.data?.counts || {};

  async function act(id: string, action: 'accept' | 'decline') {
    try { await api(`/api/favorites/me/orders/${id}/${action}`, { method: 'POST' }); q.reload(); }
    catch (e: any) { Alert.alert('Order', e.message || 'Could not update.'); }
  }
  const label = (l: string, n?: number) => (n ? `${l} ${n}` : l);

  return (
    <Page title="Requests" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Pills value={tab} onChange={setTab} options={[{ value: 'new', label: label('New', c.new) }, { value: 'progress', label: 'In progress' }, { value: 'done', label: 'Delivered' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !items.length ? <EmptyState icon="receipt-outline" title="No requests here" body="Video shout-outs and custom orders from fans show up here." /> : items.map((o) => (
        <View key={o.id} style={{ padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar name={o.buyer} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{o.title}</Text>
              <Text style={{ color: colors.mute, fontSize: 12.5 }}>From {o.buyer}{o.due ? ` · due ${o.due}` : ''}</Text>
            </View>
            <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '800' }}>{ngn(o.priceNgn)}</Text>
          </View>
          {!!o.note && <Text style={{ color: colors.mute, fontSize: 14, fontStyle: 'italic', marginTop: 10 }}>“{o.note}”</Text>}
          {tab === 'new' && (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <View style={{ flex: 1 }}><GradientButton label="Accept" size="sm" onPress={() => act(o.id, 'accept')} fullWidth /></View>
              <View style={{ flex: 1 }}><GradientButton label="Decline" size="sm" variant="secondary" onPress={() => act(o.id, 'decline')} fullWidth /></View>
            </View>
          )}
        </View>
      ))}
      <Note>Fans pay up front and money is held until you deliver. Decline within 48 hours or it expires.</Note>
    </Page>
  );
}
