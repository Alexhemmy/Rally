/** Favorite Studio - Rally design (screen 88)
 * Cash-out card, audience stats, This week checklist. Money never changes rank.
 */
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Page, Cap, Group, Row, Tile, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

export default function Studio() {
  const { colors } = useTheme();
  const router = useRouter();
  const me = useApi<any>('/api/auth/me');
  const earn = useApi<any>('/api/favorites/me/earnings');
  const studio = useApi<any>('/api/favorites/me/studio'); // TODO(api): fans, views, to-do items

  const user = me.data?.user || me.data;
  const bal = earn.data?.balance;
  const s = studio.data || {};
  const reload = () => { me.reload(); earn.reload(); studio.reload(); };
  const todo: { id: string; title: string; trail: string; done?: boolean; href?: string }[] = s.todo ?? [
    { id: 'verify', title: 'Verify your identity to cash out', trail: user?.favoriteProfile?.verificationStatus === 'VERIFIED' ? 'Done' : 'Open', done: user?.favoriteProfile?.verificationStatus === 'VERIFIED', href: '/dashboard/verify' },
    { id: 'post', title: 'Post a Moment this week', trail: '', href: '/new-post' },
  ];

  return (
    <Page title="Favorite studio" hideBack right={<Pressable onPress={() => router.push('/notifications' as any)} hitSlop={10} accessibilityLabel="Notifications"><Ionicons name="notifications-outline" size={22} color={colors.text} /></Pressable>} onRefresh={reload} refreshing={earn.loading}>
      {me.loading && !user ? <Loading /> : me.error && !user ? <Failed message={me.error} onRetry={reload} /> : (
        <>
          <LinearGradient colors={[...colors.gradient] as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 18, marginTop: 6 }}>
            <Text style={{ color: colors.onPrimary, opacity: 0.8, fontSize: 13, fontWeight: '600' }}>Available to cash out</Text>
            <Text style={{ color: colors.onPrimary, fontSize: 36, fontWeight: '900', letterSpacing: -1, marginTop: 2 }}>{ngn(bal?.availableNgn ?? bal?.available)}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              {[['Cash out', '/dashboard/cashout'], ['Statement', '/dashboard/statement']].map(([l, h]) => (
                <Pressable key={l} onPress={() => router.push(h as any)} accessibilityRole="button" style={{ flex: 1, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.28)', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: colors.onPrimary, fontSize: 15, fontWeight: '800' }}>{l}</Text>
                </Pressable>
              ))}
            </View>
            {bal?.pending ? <Text style={{ color: colors.onPrimary, opacity: 0.75, fontSize: 12.5, marginTop: 10 }}>Pending {ngn(bal.pendingNgn ?? bal.pending)}{s.clearsIn ? ` · Clears in ${s.clearsIn}` : ''}</Text> : null}
          </LinearGradient>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Tile label="Fans" value={s.fans != null ? String(s.fans) : '—'} delta={s.fansDelta} />
            <Tile label="Moment views" value={s.views != null ? String(s.views) : '—'} delta={s.viewsDelta} />
          </View>

          <Cap>Today</Cap>
          <Group>
            {todo.map((t, i) => (
              <Row key={t.id} title={t.title} value={t.trail} last={i === todo.length - 1} onPress={t.href ? () => router.push(t.href as any) : undefined}
                right={t.done ? <Ionicons name="checkmark-circle" size={22} color={colors.teal} /> : undefined} />
            ))}
          </Group>

          <Cap>Manage</Cap>
          <Group>
            <Row icon="create-outline" title="Edit page" onPress={() => router.push('/dashboard/edit-page' as any)} />
            <Row icon="gift-outline" title="Gifts and thank-yous" onPress={() => router.push('/dashboard/gifts' as any)} />
            <Row icon="stats-chart-outline" title="Insights" onPress={() => router.push('/dashboard/insights' as any)} />
            <Row icon="people-outline" title="Supporters" onPress={() => router.push('/dashboard/supporters' as any)} />
            <Row icon="radio-outline" title="Go live" onPress={() => router.push('/live/setup' as any)} />
            <Row icon="receipt-outline" title="Requests and orders" onPress={() => router.push('/dashboard/requests' as any)} />
            <Row icon="ribbon-outline" title="Fan Club tiers" onPress={() => router.push('/dashboard/fan-club' as any)} />
            <Row icon="shield-checkmark-outline" title="Moderation" onPress={() => router.push('/dashboard/moderation' as any)} />
            <Row icon="card-outline" title="Payout account" onPress={() => router.push('/dashboard/payouts' as any)} last />
          </Group>
          <View style={{ marginTop: 14 }}><Note>Gifts never change your rank. Rankings use activity and community.</Note></View>
        </>
      )}
    </Page>
  );
}
