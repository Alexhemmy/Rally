/** Me hub - Rally design (screen 147) */
import { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Avatar, EmptyState, GradientButton } from '@/components/ui';
import { Group, Row } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { getToken } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function MeHub() {
  const { colors } = useTheme();
  const router = useRouter();
  const authed = !!getToken();
  const me = useApi<any>(authed ? '/api/auth/me' : null);
  const wal = useApi<any>(authed ? '/api/tokens/wallet' : null);
  useFocusEffect(useCallback(() => { if (authed) { me.reload(); wal.reload(); } }, [authed]));
  const u = me.data?.user || me.data;
  const isFav = u?.role === 'FAVORITE';
  const go = (h: string) => () => router.push(h as any);

  if (!authed) return <Screen><EmptyState icon="person-outline" title="Join Rally" body="Log in to see your profile, Tokens and activity." action={<GradientButton label="Log in" onPress={() => router.push('/login')} />} /></Screen>;

  return (
    <Screen scroll refreshing={me.loading} onRefresh={() => { me.reload(); wal.reload(); }}>
      <Pressable onPress={go('/profile')} accessibilityRole="button" accessibilityLabel="Open my profile" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 }}>
        <Avatar name={u?.displayName || '?'} uri={u?.avatarUrl || undefined} size={64} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: 21, fontWeight: '800' }}>{u?.displayName || ' '}</Text>
          <Text style={{ color: colors.mute, fontSize: 13.5 }}>@{u?.handle}</Text>
          {!!u?.supporterLevel && <View style={{ alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 8, height: 20, borderRadius: 10, backgroundColor: colors.gold + '26', justifyContent: 'center' }}><Text style={{ color: colors.gold, fontSize: 10, fontWeight: '900', letterSpacing: 0.6 }}>{String(u.supporterLevel).toUpperCase()} SUPPORTER</Text></View>}
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.dim} />
      </Pressable>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginVertical: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontWeight: '900', fontSize: 18 }}>T</Text></View>
        <View style={{ flex: 1 }}><Text style={{ color: colors.mute, fontSize: 12.5 }}>Tokens</Text><Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>{wal.data ? Number(wal.data.wallet?.balance ?? 0).toLocaleString() : '—'}</Text></View>
        <Pressable onPress={go('/buy-tokens')} accessibilityRole="button" style={{ height: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: colors.gold, justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontWeight: '800', fontSize: 14 }}>Top up</Text></Pressable>
      </View>

      <Group>
        <Row icon="trophy-outline" title="Badges and levels" onPress={go('/levels')} />
        <Row icon="folder-outline" title="Collections" value={u?.stats?.collections != null ? String(u.stats.collections) : undefined} onPress={go('/collections')} />
        <Row icon="bookmark-outline" title="Saved" onPress={go('/saved')} />
        <Row icon="time-outline" title="Activity" onPress={go('/activity')} />
        <Row icon="receipt-outline" title="Memberships, orders and library" onPress={go('/purchases')} />
        <Row icon="speedometer-outline" title="Rally Score" onPress={go('/rally-score')} />
        <Row icon="ribbon-outline" title="Badges" onPress={go('/badges')} />
        <Row icon="gift-outline" title="Giveaways" onPress={go('/giveaways')} />
        <Row icon="flame-outline" title="Rivalries and Fandom Battle" onPress={go('/fandom-battle')} last />
      </Group>
      <View style={{ height: 12 }} />
      <Group>
        <Row icon="options-outline" title="Settings" onPress={go('/settings')} />
        <Row icon="wallet-outline" title="Spending limits" onPress={go('/spending-limits')} />
        <Row icon="notifications-outline" title="Notification settings" onPress={go('/notification-settings')} />
        <Row icon="download-outline" title="Your data" onPress={go('/your-data')} />
        <Row icon="shield-checkmark-outline" title="Privacy and safety" onPress={go('/privacy-safety')} last />
      </Group>
      <Pressable onPress={go(isFav ? '/dashboard' : '/upgrade')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, padding: 16, borderRadius: 20, borderWidth: 1.5, borderColor: colors.gold + '99', backgroundColor: colors.panel }}>
        <Ionicons name="ribbon" size={22} color={colors.gold} />
        <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '800' }}>{isFav ? 'Favorite studio' : 'Become a Favorite'}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{isFav ? 'Earnings, supporters and live' : 'Share your work and earn'}</Text></View>
        <Ionicons name="chevron-forward" size={18} color={colors.gold} />
      </Pressable>
    </Screen>
  );
}
