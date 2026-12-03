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
          <Cap>Money and Gifts</Cap>
          <Group>
            <Row icon="cash-outline" title="Earnings" onPress={() => router.push('/dashboard/earnings' as any)} />
            <Row icon="time-outline" title="Pending Points" onPress={() => router.push('/dashboard/pending-points' as any)} />
            <Row icon="calendar-outline" title="Payout schedule" onPress={() => router.push('/dashboard/payout-schedule' as any)} />
            <Row icon="swap-horizontal-outline" title="Cash-out rate" onPress={() => router.push('/dashboard/cashout-rate' as any)} />
            <Row icon="sparkles-outline" title="Signature Gift" onPress={() => router.push('/dashboard/signature-gift' as any)} />
            <Row icon="flash-outline" title="Limited drop" onPress={() => router.push('/dashboard/limited-drop' as any)} />
          </Group>
          <Cap>Your page and fans</Cap>
          <Group>
            <Row icon="pricetag-outline" title="Listings and store" onPress={() => router.push('/dashboard/listing' as any)} />
            <Row icon="layers-outline" title="Supporter levels" onPress={() => router.push('/dashboard/supporter-levels' as any)} />
            <Row icon="ribbon-outline" title="Award a badge" onPress={() => router.push('/dashboard/award-badge' as any)} />
            <Row icon="star-outline" title="Picks" onPress={() => router.push('/dashboard/picks' as any)} />
            <Row icon="film-outline" title="Fan Moments" onPress={() => router.push('/dashboard/fan-moments' as any)} />
            <Row icon="notifications-outline" title="Alerts" onPress={() => router.push('/dashboard/alerts' as any)} />
            <Row icon="link-outline" title="Links" onPress={() => router.push('/dashboard/links' as any)} />
            <Row icon="share-social-outline" title="Share page" onPress={() => router.push('/dashboard/share-page' as any)} />
            <Row icon="color-palette-outline" title="Page template" onPress={() => router.push('/dashboard/template' as any)} />
            <Row icon="language-outline" title="Bio languages" onPress={() => router.push('/dashboard/bio-languages' as any)} />
          </Group>
          <Cap>Community and safety</Cap>
          <Group>
            <Row icon="chatbubbles-outline" title="Community tools" onPress={() => router.push('/dashboard/community-tools' as any)} />
            <Row icon="people-circle-outline" title="Team and moderators" onPress={() => router.push('/dashboard/team' as any)} />
            <Row icon="flame-outline" title="Beef Radar" onPress={() => router.push('/dashboard/beef-radar' as any)} />
            <Row icon="hourglass-outline" title="Probation" onPress={() => router.push('/dashboard/probation' as any)} last />
          </Group>
          <View style={{ marginTop: 14 }}><Note>Gifts never change your rank. Rankings use activity and community.</Note></View>
        </>
      )}
    </Page>
  );
}
