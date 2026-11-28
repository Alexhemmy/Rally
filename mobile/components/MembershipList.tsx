/** Fan club memberships list (mockup 54 Clubs tab, also used by Subscriptions). Existing /api/subscriptions endpoints. */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Loading, Failed } from '@/components/studio/Kit';
import { Badge, Initials } from '@/components/studio/Kit2';
import { Card, MsgBar, Msg, Pill, when } from '@/components/studio/Kit3';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';
import { useHaptics } from '@/hooks/useHaptics';

type Sub = {
  id: string; status: string; currentPeriodEnd: string;
  tier: { id?: string; name: string; priceCents: number; currency: string; perks?: string[] } | null;
  favorite?: { handle?: string; displayName?: string } | null; // TODO(api): club owner is assumed on the subscription
};

const money = (t: Sub['tier']) => !t ? '' : !t.currency || t.currency === 'NGN' ? ngn(t.priceCents / 100) : `${(t.priceCents / 100).toFixed(2)} ${t.currency}`;

export function MembershipList({ reloadKey }: { reloadKey?: number }) {
  const { colors } = useTheme();
  const { impact } = useHaptics();
  const router = useRouter();
  const q = useApi<{ subscriptions: Sub[] }>('/api/subscriptions/me');
  const [msg, setMsg] = useState<Msg>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const subs = q.data?.subscriptions || [];

  async function run(id: string, action: 'cancel' | 'pause' | 'resume') {
    setActingId(id); setMsg(null); impact('medium');
    try {
      await api('/api/subscriptions/' + id + '/' + action, { method: 'POST' });
      await q.reload();
      setMsg({ type: 'success', text: action === 'cancel' ? 'Membership cancelled. Perks last until the period ends.' : action === 'pause' ? 'Membership paused.' : 'Membership resumed.' });
      impact('success');
    } catch (e: any) { setMsg({ type: 'error', text: e.message || 'Action failed' }); }
    finally { setActingId(null); }
  }
  const confirmCancel = (s: Sub) => Alert.alert('Cancel membership?', 'You keep your perks until the end of this period.', [{ text: 'Keep it', style: 'cancel' }, { text: 'Cancel membership', style: 'destructive', onPress: () => run(s.id, 'cancel') }]);

  if (q.loading && !q.data) return <Loading />;
  if (q.error && !q.data) return <Failed message={q.error} onRetry={q.reload} />;
  return (
    <View key={reloadKey}>
      <MsgBar msg={msg} />
      {subs.length === 0 ? (
        <EmptyState icon="people-outline" title="No memberships yet" body="Join a Favorite's fan club from their profile. Cancel or pause any time." />
      ) : subs.map((s) => {
        const name = s.favorite?.displayName ? `${s.favorite.displayName}'s club` : s.tier?.name ?? 'Membership';
        const paused = s.status === 'paused'; const cancelled = s.status === 'cancelled';
        const date = when(s.currentPeriodEnd);
        return (
          <Card key={s.id} style={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Initials name={name} size={48} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{name}</Text>
                <Text style={{ color: colors.mute, fontSize: 13.5 }}>{s.tier ? `${s.tier.name} · ${money(s.tier)} / month` : ''}</Text>
              </View>
              <Badge label={s.status} tone={cancelled ? 'coral' : paused ? 'gold' : 'teal'} />
            </View>
            {!!date && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44, marginTop: 8, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <Text style={{ color: colors.mute, fontSize: 15 }}>{cancelled ? 'Perks end' : 'Renews'}</Text>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{date}</Text>
              </View>
            )}
            {!cancelled && (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                {!!s.favorite?.handle && <Pill flex label="Change tier" onPress={() => router.push({ pathname: '/subscriptions', params: { handle: s.favorite!.handle } } as any)} />}
                <Pill flex label={paused ? 'Resume' : 'Pause'} busy={actingId === s.id} disabled={!!actingId} onPress={() => run(s.id, paused ? 'resume' : 'pause')} />
                <Pill flex tone="coral" label="Cancel" disabled={!!actingId} onPress={() => confirmCancel(s)} />
              </View>
            )}
          </Card>
        );
      })}
    </View>
  );
}
