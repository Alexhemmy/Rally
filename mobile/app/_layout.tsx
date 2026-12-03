/** Root Layout
 * App-wide providers + themed navigation stack.
 * Fully driven by the Ink & Frost design system.
 */
import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';
import { SessionProvider } from '@/components/SessionProvider';
import { useApplyMotionPrefs } from '@/lib/motionPrefs';
import { onApiEvent } from '@/lib/apiEvents';
import { BiometricGate } from '@/components/BiometricGate';

function RootStack() {
  const router = useRouter();
  useEffect(() => onApiEvent((e) => {
    if (e.type === 'session-ended') router.push('/session-ended' as any);
    else if (e.type === 'slow-down') router.push({ pathname: '/slow-down', params: { minutes: String(e.minutes) } } as any);
    else if (e.type === 'maintenance') router.replace({ pathname: '/maintenance', params: { back: e.back || '', status: e.status || '' } } as any);
    else if (e.type === 'update-required') router.replace({ pathname: '/update-required', params: { url: e.url || '' } } as any);
  }), [router]);
  const { colors, isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.ink,
          },
          headerTintColor: colors.text,
          headerTitleAlign: 'center',
          headerTitleStyle: {
            color: colors.text,
            fontWeight: '700',
            fontSize: 16,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: colors.bg,
          },
          animation: 'slide_from_right',
        }}
      >
        {/* Entry and onboarding (full screen, own top bars) */}
        <Stack.Screen name="index" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="intro" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="role" options={{ headerShown: false }} />

        {/* Tabs */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Core */}
        <Stack.Screen name="favorite/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="specialty" options={{ headerShown: false }} />
        <Stack.Screen name="browse" options={{ headerShown: false }} />
        <Stack.Screen name="spotlight/[slug]" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/template" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/links" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/share-page" options={{ headerShown: false }} />
        <Stack.Screen name="share-moment/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="refund/tokens" options={{ headerShown: false }} />
        <Stack.Screen name="bonus-tokens" options={{ headerShown: false }} />
        <Stack.Screen name="pay-momo" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/payout-schedule" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/cashout-rate" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/pending-points" options={{ headerShown: false }} />
        <Stack.Screen name="favorite-status/request" options={{ headerShown: false }} />
        <Stack.Screen name="favorite-status/review" options={{ headerShown: false }} />
        <Stack.Screen name="favorite-status/decision" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/probation" options={{ headerShown: false }} />
        <Stack.Screen name="fan-gift/send" options={{ headerShown: false }} />
        <Stack.Screen name="fan-gift/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="gifted-tokens" options={{ headerShown: false }} />
        <Stack.Screen name="fan-gift/recovered" options={{ headerShown: false }} />
        <Stack.Screen name="fan-gift/who" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/signature-gift" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/limited-drop" options={{ headerShown: false }} />
        <Stack.Screen name="group-gift/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="combo-gift" options={{ headerShown: false }} />
        <Stack.Screen name="membership/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="membership/failed" options={{ headerShown: false }} />
        <Stack.Screen name="library" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/listing" options={{ headerShown: false }} />
        <Stack.Screen name="order/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="giving/index" options={{ headerShown: false }} />
        <Stack.Screen name="giving/nominate" options={{ headerShown: false }} />
        <Stack.Screen name="giving/new-campaign" options={{ headerShown: false }} />
        <Stack.Screen name="giving/campaign/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="giving/give" options={{ headerShown: false }} />
        <Stack.Screen name="giving/receipt/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="membership/pause" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="report-campaign" options={{ headerShown: false }} />
        <Stack.Screen name="giving/board" options={{ headerShown: false }} />
        <Stack.Screen name="giving/pledge" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/fund" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/claim/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/proof/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/score" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/appeal" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/timeline/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/request/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/heated" options={{ headerShown: false }} />
        <Stack.Screen name="poll/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="rank/mine" options={{ headerShown: false }} />
        <Stack.Screen name="rank/settings" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/supporter-levels" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/award-badge" options={{ headerShown: false }} />
        <Stack.Screen name="credits" options={{ headerShown: false }} />
        <Stack.Screen name="credits-add" options={{ headerShown: false }} />
        <Stack.Screen name="moments/cohost" options={{ headerShown: false }} />
        <Stack.Screen name="group/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="group/split" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/team" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/appoint-moderator" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/conduct" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="pin-message" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="dashboard/picks" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/fan-moments" options={{ headerShown: false }} />
        <Stack.Screen name="flash/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="rally-moment/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="moments/details/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="community/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="community/art/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/alerts" options={{ headerShown: false }} />
        <Stack.Screen name="account-notice" options={{ headerShown: false }} />
        <Stack.Screen name="strikes" options={{ headerShown: false }} />
        <Stack.Screen name="appeals/index" options={{ headerShown: false }} />
        <Stack.Screen name="report-account" options={{ headerShown: false }} />
        <Stack.Screen name="allow/[kind]" options={{ headerShown: false }} />
        <Stack.Screen name="maintenance" options={{ headerShown: false }} />
        <Stack.Screen name="update-required" options={{ headerShown: false }} />
        <Stack.Screen name="link-failed" options={{ headerShown: false }} />
        <Stack.Screen name="delete-post" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="session-ended" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="slow-down" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="wallet" options={{ headerShown: false }} />
        <Stack.Screen name="motion" options={{ headerShown: false }} />
        <Stack.Screen name="gift-tiers" options={{ headerShown: false }} />
        <Stack.Screen name="sound-haptics" options={{ headerShown: false }} />
        <Stack.Screen name="styleguide" options={{ headerShown: false }} />
        <Stack.Screen name="community/room/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/beef-radar" options={{ headerShown: false }} />
        <Stack.Screen name="compare" options={{ headerShown: false }} />
        <Stack.Screen name="supporters/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="badges" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/new" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/results/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="fandom-battle" options={{ headerShown: false }} />
        <Stack.Screen name="rally-score" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/community-tools" options={{ headerShown: false }} />
        <Stack.Screen name="notification-settings" options={{ headerShown: false }} />
        <Stack.Screen name="spending-limits" options={{ headerShown: false }} />
        <Stack.Screen name="payment-result" options={{ headerShown: false }} />
        <Stack.Screen name="your-data" options={{ headerShown: false }} />
        <Stack.Screen name="purchases" options={{ headerShown: false }} />
        <Stack.Screen name="report-comment" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="screens" options={{ headerShown: false }} />
        <Stack.Screen name="post/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="gift-sent" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="new-post" options={{ headerShown: false }} />
        <Stack.Screen name="auto-translate" options={{ headerShown: false }} />
        <Stack.Screen name="glossary" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/bio-languages" options={{ headerShown: false }} />
        <Stack.Screen name="u/[handle]" options={{ title: 'Profile' }} />
        <Stack.Screen name="moments/[id]" options={{ title: 'Moment' }} />
        <Stack.Screen name="search/index" options={{ title: 'Search' }} />

        {/* Auth (full screen with the shared top bar) */}
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register/index" options={{ headerShown: false }} />
        <Stack.Screen name="forgot-password/index" options={{ headerShown: false }} />

        {/* Features */}
        <Stack.Screen name="campaigns/index" options={{ title: 'Campaigns' }} />
        <Stack.Screen name="campaigns/[id]" options={{ title: 'Campaign' }} />
        <Stack.Screen name="rankings/index" options={{ headerShown: false }} />
        <Stack.Screen name="cityrankings" options={{ title: 'City rankings' }} />
        <Stack.Screen name="live/index" options={{ headerShown: false }} />
        <Stack.Screen name="merch" options={{ title: 'Merch' }} />
        <Stack.Screen name="predictions" options={{ title: 'Predictions' }} />
        <Stack.Screen name="junior" options={{ title: 'Junior Favorite' }} />
        <Stack.Screen name="rivalries/index" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/index" options={{ title: 'Giveaways' }} />

        {/* Creator tools */}
        <Stack.Screen name="dashboard/index" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/edit-page" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/gifts" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/cashout" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/cashout-done" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/statement" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/insights" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/supporters" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/requests" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/fan-club" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/moderation" options={{ headerShown: false }} />
        <Stack.Screen name="live/setup" options={{ headerShown: false }} />
        <Stack.Screen name="live/host" options={{ headerShown: false }} />
        <Stack.Screen name="live/ended" options={{ headerShown: false }} />
        <Stack.Screen name="notice/[id]" options={{ headerShown: false }} />

        <Stack.Screen name="dashboard/earnings/index" options={{ title: 'Earnings' }} />
        <Stack.Screen name="dashboard/payouts/index" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard/verify/index" options={{ headerShown: false }} />
        <Stack.Screen
          name="compose-moment"
          options={{ title: 'New Moment', presentation: 'modal' }}
        />

        {/* Me */}
        <Stack.Screen name="profile" options={{ headerShown: false }} />
        <Stack.Screen name="levels" options={{ headerShown: false }} />
        <Stack.Screen name="activity" options={{ headerShown: false }} />
        <Stack.Screen name="saved" options={{ headerShown: false }} />
        <Stack.Screen name="account" options={{ headerShown: false }} />
        <Stack.Screen name="devices" options={{ headerShown: false }} />

        {/* Teens and Rivalry */}
        <Stack.Screen name="age" options={{ headerShown: false }} />
        <Stack.Screen name="teens/guardian" options={{ headerShown: false }} />
        <Stack.Screen name="teens/waiting" options={{ headerShown: false }} />
        <Stack.Screen name="teens/parent-view" options={{ headerShown: false }} />
        <Stack.Screen name="teens/limits" options={{ headerShown: false }} />
        <Stack.Screen name="teens/spending-limit" options={{ headerShown: false }} />
        <Stack.Screen name="teens/safe-mode" options={{ headerShown: false }} />
        <Stack.Screen name="teens/turned-18" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/settings" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/new" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/challenge/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/result/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/callout" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/cooldown" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/trophies" options={{ headerShown: false }} />

        {/* Moments and Live */}
        <Stack.Screen name="record" options={{ headerShown: false }} />
        <Stack.Screen name="moments/edit" options={{ headerShown: false }} />
        <Stack.Screen name="moments/settings" options={{ headerShown: false }} />
        <Stack.Screen name="moments/live" options={{ headerShown: false }} />
        <Stack.Screen name="moments/insights/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="sound/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="live/waiting/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="live/watch/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="live/over/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="live/scheduled" options={{ headerShown: false }} />

        {/* Fan flows (own top bars) */}
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="edit-profile" options={{ headerShown: false }} />
        <Stack.Screen name="buy-tokens" options={{ headerShown: false }} />
        <Stack.Screen name="pay" options={{ headerShown: false }} />
        <Stack.Screen name="fan-club/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="request/[handle]" options={{ headerShown: false }} />
        <Stack.Screen name="following" options={{ headerShown: false }} />
        <Stack.Screen name="privacy-safety" options={{ headerShown: false }} />
        <Stack.Screen name="blocked" options={{ headerShown: false }} />
        <Stack.Screen name="giveaways/entered" options={{ headerShown: false }} />
        <Stack.Screen name="receipt/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="refund/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="help" options={{ headerShown: false }} />
        <Stack.Screen name="language" options={{ headerShown: false }} />
        <Stack.Screen name="rivalries/join" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />

        {/* Account & settings */}
        <Stack.Screen name="security" options={{ title: 'Security' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="onboarding/index" options={{ title: 'Onboarding' }} />
        <Stack.Screen
          name="connection"
          options={{ title: 'Connection', presentation: 'modal' }}
        />
        <Stack.Screen
          name="permissions"
          options={{ title: 'App permissions', presentation: 'modal' }}
        />

        {/* Info */}
        <Stack.Screen name="about/index" options={{ title: 'About' }} />
        <Stack.Screen name="faq/index" options={{ title: 'FAQ' }} />
        <Stack.Screen name="how-to-use" options={{ title: 'How to use' }} />
        <Stack.Screen name="support" options={{ title: 'Support' }} />
        <Stack.Screen name="privacy/index" options={{ title: 'Privacy' }} />
        <Stack.Screen name="terms/index" options={{ title: 'Terms' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useApplyMotionPrefs();
  return (
    <ThemeProvider>
      <SessionProvider>
        <SafeAreaProvider>
          <BiometricGate>
            <RootStack />
          </BiometricGate>
        </SafeAreaProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
