/** Onboarding - Rally design (mockups 56-62)
 * Profile (4/6) -> [Safe mode, under 18] -> Follow Favorites (5/6) -> Monthly limit (6/6)
 * -> Notifications -> [Favorite payment] -> All set / Page ready.
 * Progress is synced to the account so it resumes on any device. KYC is optional and later.
 * Existing endpoints kept: /api/auth/me, /api/auth/onboarding/progress|complete, /api/users/me,
 * /api/media/upload, /api/upgrades/purchase-favorite-role(+confirm). Everything else is TODO(api).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { GradientButton, Avatar, TextField, Note, IconWell } from '@/components/ui';
import { StepHeader, HeroTile, ChoiceCard, InfoRow } from '@/components/onboarding/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api, getToken } from '@/lib/api';
import { getApiUrl } from '@/lib/config';
import { storage } from '@/lib/storage';
import { isBiometricLockEnabled, setBiometricLockEnabled, biometricAvailable } from '@/components/BiometricGate';
import { useHaptics } from '@/hooks/useHaptics';
import { useSounds } from '@/hooks/useSounds';

type Phase = 'profile' | 'safe' | 'follow' | 'limit' | 'notify' | 'role' | 'done';
type Suggestion = { handle: string; displayName: string; avatarUrl?: string | null; bio?: string | null; city?: string | null; group: string; following?: boolean };

const GROUPS = ['Gospel', 'Afrobeats', 'Comedy'];
const HANDLE_RE = /^[a-z0-9._]{3,24}$/i;
const naira = (n: number) => '₦' + n.toLocaleString('en-NG');

export default function OnboardingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string }>();
  const { colors } = useTheme();
  const { impact } = useHaptics();
  const { success, click, error: errSound } = useSounds();

  const wantsFavorite = params.role === 'FAVORITE';
  const [booting, setBooting] = useState(true);
  const [busy, setBusy] = useState(false);
  const [isMinor, setIsMinor] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // profile
  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [handleState, setHandleState] = useState<'idle' | 'checking' | 'ok' | 'bad' | 'taken'>('idle');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  // follow
  const [sugg, setSugg] = useState<Suggestion[] | null>(null);
  const [followed, setFollowed] = useState<Record<string, boolean>>({});
  // limit
  const [limit, setLimit] = useState<number | null>(20000);
  const [remind, setRemind] = useState(true);
  // notifications
  const [notif, setNotif] = useState({ live: true, replies: true, giveaways: true, rivalry: false, quiet: true });
  // security
  const [bioAvail, setBioAvail] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(false);

  const phases: Phase[] = useMemo(() => {
    const p: Phase[] = ['profile'];
    if (isMinor) p.push('safe');
    p.push('follow', 'limit', 'notify');
    if (wantsFavorite && !isFavorite) p.push('role');
    p.push('done');
    return p;
  }, [isMinor, wantsFavorite, isFavorite]);
  const [idx, setIdx] = useState(0);
  const phase = phases[Math.min(idx, phases.length - 1)];
  const favoriteDone = wantsFavorite || isFavorite;
  const firstName = (displayName || '').trim().split(' ')[0] || 'there';

  useEffect(() => {
    (async () => {
      try {
        const avail = await biometricAvailable();
        setBioAvail(avail.available);
        setBioEnabled(await isBiometricLockEnabled());
      } catch { /* no biometrics */ }
      try {
        if (!getToken()) { router.replace('/login'); return; }
        const res: any = await api('/api/auth/me');
        const me = res.user || res;
        if (me.onboardingCompleted) { router.replace('/home' as any); return; }
        setDisplayName(me.displayName || '');
        setAvatarUrl(me.avatarUrl || '');
        setBio(me.bio || '');
        setHandle(me.handle || me.username || '');
        setIsFavorite(me.role === 'FAVORITE');
        // TODO(api): confirm field names for minors
        const dob = me.birthDate || me.dateOfBirth;
        const age = dob ? Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000) : null;
        setIsMinor(!!(me.isMinor || me.safeMode || (age !== null && age < 18)));
        if (typeof me.onboardingStep === 'number' && me.onboardingStep > 1) setIdx(me.onboardingStep - 1);
      } catch { /* continue with defaults */ } finally { setBooting(false); }
    })();
  }, []);

  /* ---- username availability ---- */
  const checkSeq = useRef(0);
  useEffect(() => {
    if (!handle) { setHandleState('idle'); return; }
    if (!HANDLE_RE.test(handle)) { setHandleState('bad'); return; }
    const n = ++checkSeq.current;
    setHandleState('checking');
    const t = setTimeout(async () => {
      try {
        // TODO(api): availability endpoint is assumed
        const r = await api<{ available: boolean }>('/api/users/handle-available?handle=' + encodeURIComponent(handle));
        if (n === checkSeq.current) setHandleState(r.available ? 'ok' : 'taken');
      } catch { if (n === checkSeq.current) setHandleState('ok'); /* server validates on save */ }
    }, 400);
    return () => clearTimeout(t);
  }, [handle]);

  /* ---- suggestions ---- */
  useEffect(() => {
    if (phase !== 'follow' || sugg) return;
    (async () => {
      const out: Suggestion[] = [];
      await Promise.all(GROUPS.map(async (g) => {
        try {
          const r = await api<{ favorites: any[] }>('/api/discover/search?q=' + encodeURIComponent(g));
          (r.favorites || []).slice(0, 3).forEach((f) => out.push({
            handle: f.handle, displayName: f.displayName || f.handle, avatarUrl: f.avatarUrl, bio: f.bio,
            city: f.favoriteProfile?.city, group: g, following: f.following,
          }));
        } catch { /* skip group */ }
      }));
      const seen = new Set<string>();
      const uniq = out.filter((s) => (seen.has(s.handle) ? false : (seen.add(s.handle), true)));
      setSugg(uniq);
      const pre: Record<string, boolean> = {};
      uniq.forEach((s) => { if (s.following) pre[s.handle] = true; });
      setFollowed(pre);
    })();
  }, [phase, sugg]);

  const persist = useCallback(async (n: number) => {
    try { await api('/api/auth/onboarding/progress', { method: 'POST', body: JSON.stringify({ step: n }) }); } catch { /* best effort */ }
  }, []);
  const go = useCallback(async (to: number) => { impact('light'); setIdx(to); persist(to + 1); }, [impact, persist]);
  const next = () => go(Math.min(idx + 1, phases.length - 1));
  const back = idx > 0 ? () => { click(); setIdx(idx - 1); } : undefined;

  async function pickAvatar() {
    click();
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission needed', 'Allow photo library access to choose a profile photo.'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true, allowsEditing: true, aspect: [1, 1] });
    if (res.canceled || !res.assets?.[0]?.base64) return;
    const a = res.assets[0];
    setBusy(true);
    try {
      const up = await api<{ media: { url: string; absoluteUrl?: string } }>('/api/media/upload', { method: 'POST', body: JSON.stringify({ mimeType: a.mimeType || 'image/jpeg', base64: a.base64 }) });
      const base = await getApiUrl();
      setAvatarUrl(up.media.absoluteUrl || base + up.media.url);
      success();
    } catch (e: any) { errSound(); Alert.alert('Photo', e.message || 'Upload failed.'); } finally { setBusy(false); }
  }

  async function saveProfile() {
    if (!displayName.trim()) { Alert.alert('Profile', 'Please add a display name.'); return; }
    if (handleState === 'bad' || handleState === 'taken') return;
    setBusy(true);
    try {
      const patch: Record<string, unknown> = { displayName: displayName.trim(), bio: bio.trim() };
      if (handle) patch.handle = handle.toLowerCase(); // TODO(api): handle field name
      if (avatarUrl) patch.avatarUrl = avatarUrl;
      await api('/api/users/me', { method: 'PATCH', body: JSON.stringify(patch) });
      success();
      await next();
    } catch (e: any) { errSound(); Alert.alert('Could not save', e.message || 'Check your connection and try again.'); } finally { setBusy(false); }
  }

  function toggleFollow(h: string) {
    impact('light');
    const on = !followed[h];
    setFollowed((f) => ({ ...f, [h]: on }));
    // TODO(api): follow endpoint is assumed
    api(`/api/favorites/${h}/follow`, { method: on ? 'POST' : 'DELETE' }).catch(() => setFollowed((f) => ({ ...f, [h]: !on })));
  }

  async function saveLimit() {
    setBusy(true);
    const body = { monthlyLimitNgn: limit, remindAt80: remind };
    await storage.setString('rally_spend_limit', JSON.stringify(body));
    try { await api('/api/wallet/spending-limit', { method: 'PUT', body: JSON.stringify(body) }); /* TODO(api) */ } catch { /* kept on device; synced later */ }
    setBusy(false);
    await next();
  }

  async function allowNotifications(ask: boolean) {
    setBusy(true);
    try {
      if (ask) {
        const N = await import('expo-notifications');
        const cur = await N.getPermissionsAsync();
        if (!cur.granted) await N.requestPermissionsAsync();
      }
      await storage.setString('rally_notif_prefs', JSON.stringify(notif));
      // TODO(api): preferences endpoint is assumed
      if (ask) await api('/api/notifications/preferences', { method: 'PUT', body: JSON.stringify(notif) }).catch(() => {});
    } catch { /* permission prompt failed - continue */ } finally { setBusy(false); }
    await next();
  }

  async function startFavoritePurchase() {
    setBusy(true);
    try {
      const res = await api<{ granted?: boolean; checkout?: { authorizationUrl?: string } }>('/api/upgrades/purchase-favorite-role', { method: 'POST', body: '{}' });
      if (res.checkout?.authorizationUrl) {
        await Linking.openURL(res.checkout.authorizationUrl);
        Alert.alert('Complete payment', 'Finish the payment in your browser, then come back and tap "I have paid".');
      } else { setIsFavorite(true); await next(); }
    } catch (e: any) { errSound(); Alert.alert('Upgrade', e.message || 'Could not start checkout.'); } finally { setBusy(false); }
  }
  async function confirmFavoritePurchase() {
    setBusy(true);
    try {
      const res = await api<{ granted: boolean }>('/api/upgrades/purchase-favorite-role/confirm', { method: 'POST', body: '{}' });
      if (!res.granted) { Alert.alert('Payment pending', 'We have not received your payment yet. Tap "I have paid" again once it is complete.'); return; }
      setIsFavorite(true); impact('success'); await next();
    } catch (e: any) { errSound(); Alert.alert('Upgrade', e.message || 'Could not confirm payment.'); } finally { setBusy(false); }
  }

  async function complete(dest: string) {
    setBusy(true);
    try {
      await setBiometricLockEnabled(bioEnabled && bioAvail);
      await api('/api/auth/onboarding/complete', { method: 'POST', body: '{}' });
      success(); impact('success');
      router.replace(dest as any);
    } catch (e: any) { errSound(); Alert.alert('Onboarding', e.message || 'Could not finish. Try again.'); } finally { setBusy(false); }
  }

  if (booting) {
    return <Screen><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={colors.gold} /></View></Screen>;
  }

  const H1 = ({ children, center }: { children: string; center?: boolean }) => (
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.5, textAlign: center ? 'center' : 'left' }}>{children}</Text>
  );
  const Sub = ({ children, center }: { children: string; center?: boolean }) => (
    <Text style={{ color: colors.mute, fontSize: 15.5, lineHeight: 22, marginTop: 8, textAlign: center ? 'center' : 'left' }}>{children}</Text>
  );
  const Footer = ({ children }: { children: ReactNode }) => <View style={{ paddingTop: 10, paddingBottom: 8, gap: 4 }}>{children}</View>;
  const TextLink = ({ label, onPress }: { label: string; onPress: () => void }) => (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: colors.mute, fontSize: 15, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
  const Body = ({ children }: { children: ReactNode }) => (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
  );

  const hint =
    handleState === 'ok' ? { text: 'Available. Letters, numbers, dots and underscores.', c: colors.teal }
    : handleState === 'taken' ? { text: 'That username is taken.', c: colors.coral }
    : handleState === 'bad' ? { text: '3 to 24 characters: letters, numbers, dots, underscores.', c: colors.coral }
    : handleState === 'checking' ? { text: 'Checking...', c: colors.mute } : null;

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* ------------------------------------------------ Profile (56) */}
        {phase === 'profile' && (
          <>
            <StepHeader step={4} onBack={back ?? (() => router.back())} />
            <Body>
              <View style={{ marginTop: 18 }}><H1>Set up your profile</H1><Sub>This is how other fans see you. You can change it anytime.</Sub></View>
              <Pressable onPress={pickAvatar} accessibilityRole="button" accessibilityLabel={avatarUrl ? 'Change photo' : 'Add a photo'} style={{ alignSelf: 'center', alignItems: 'center', marginVertical: 22 }}>
                <View>
                  <Avatar name={displayName || 'R'} size={104} uri={avatarUrl || undefined} />
                  <View style={{ position: 'absolute', right: 0, bottom: 0, width: 34, height: 34, borderRadius: 17, backgroundColor: colors.gold, borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="camera" size={16} color={colors.onPrimary} />
                  </View>
                </View>
                <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 15, marginTop: 10 }}>{avatarUrl ? 'Change photo' : 'Add a photo'}</Text>
              </Pressable>
              <TextField label="Display name" value={displayName} onChangeText={setDisplayName} maxLength={40} placeholder="How you appear" autoCapitalize="words" />
              <TextField
                label="Username" value={handle} onChangeText={(t) => setHandle(t.replace(/[^a-zA-Z0-9._]/g, ''))} maxLength={24} autoCapitalize="none" autoCorrect={false} placeholder="yourname"
                left={<Text style={{ color: colors.mute, fontSize: 17 }}>@</Text>}
                right={handleState === 'ok' ? <Ionicons name="checkmark" size={20} color={colors.teal} /> : handleState === 'checking' ? <ActivityIndicator size="small" color={colors.mute} /> : undefined}
                error={handleState === 'bad' || handleState === 'taken' ? hint?.text : undefined}
                hint={handleState === 'ok' || handleState === 'checking' ? hint?.text : undefined}
              />
              <TextField label="Bio (optional)" value={bio} onChangeText={setBio} maxLength={120} multiline placeholder="A few words about you" style={{ height: 96, paddingTop: 14, textAlignVertical: 'top' }} />
              <Text style={{ color: colors.dim, fontSize: 12.5, textAlign: 'right', marginTop: -6 }}>{bio.length} / 120</Text>
            </Body>
            <Footer><GradientButton label="Continue" onPress={saveProfile} loading={busy} disabled={busy || !displayName.trim() || handleState === 'bad' || handleState === 'taken'} fullWidth /></Footer>
          </>
        )}

        {/* ------------------------------------------------ Safe mode (60) */}
        {phase === 'safe' && (
          <>
            <Body>
              <HeroTile icon="shield-checkmark" tone="teal" />
              <H1 center>Your account is set to Safe mode</H1>
              <Sub center>Because you are under 18, Rally turns on extra protections. They switch off automatically on your 18th birthday.</Sub>
              <View style={{ gap: 10, marginTop: 24 }}>
                {['Messages only from people you follow', 'Lower spending limit, set with a parent', 'No Rivalry, Call-Outs or cash gifting', 'Break reminders every 30 minutes'].map((t) => (
                  <InfoRow key={t} title={t} done />
                ))}
              </View>
              <View style={{ marginTop: 14 }}><Note icon="people-outline">A parent or guardian can link to your account to see limits and reports. They cannot read your messages.</Note></View>
            </Body>
            <Footer>
              <GradientButton label="Got it, continue" onPress={next} fullWidth />
              <TextLink label="Learn more about Safe mode" onPress={() => router.push('/junior' as any)} />
            </Footer>
          </>
        )}

        {/* ------------------------------------------------ Follow (57) */}
        {phase === 'follow' && (
          <>
            <StepHeader step={5} onBack={back} />
            <Body>
              <View style={{ marginTop: 18 }}><H1>Follow a few Favorites</H1><Sub>Pick at least 3 to fill your Home. You can follow more any time.</Sub></View>
              {sugg === null ? <ActivityIndicator color={colors.gold} style={{ marginTop: 40 }} /> : sugg.length === 0 ? (
                <View style={{ marginTop: 24 }}><Note icon="information-circle-outline" tone="mute">We could not load suggestions right now. You can skip and find Favorites from Search.</Note></View>
              ) : GROUPS.map((g) => {
                const rows = sugg.filter((s) => s.group === g);
                if (!rows.length) return null;
                return (
                  <View key={g}>
                    <Text style={{ color: colors.mute, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginTop: 20, marginBottom: 4 }}>{g.toUpperCase()}</Text>
                    {rows.map((s) => {
                      const on = !!followed[s.handle];
                      return (
                        <View key={s.handle} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                          <Avatar name={s.displayName} uri={s.avatarUrl || undefined} size={44} />
                          <View style={{ flex: 1 }}>
                            <Text numberOfLines={1} style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{s.displayName}</Text>
                            <Text numberOfLines={1} style={{ color: colors.mute, fontSize: 13, marginTop: 1 }}>{[s.bio, s.city].filter(Boolean).join(' · ')}</Text>
                          </View>
                          <Pressable onPress={() => toggleFollow(s.handle)} accessibilityRole="button" accessibilityState={{ selected: on }}
                            style={{ height: 36, minWidth: 92, paddingHorizontal: 14, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 5, backgroundColor: on ? 'transparent' : colors.gold, borderWidth: on ? 1 : 0, borderColor: colors.line }}>
                            {on && <Ionicons name="checkmark" size={14} color={colors.mute} />}
                            <Text style={{ color: on ? colors.mute : colors.onPrimary, fontSize: 14, fontWeight: '700' }}>{on ? 'Following' : 'Follow'}</Text>
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                );
              })}
              <View style={{ marginTop: 16 }}><Note>Suggestions use your interests and language, never what you spend.</Note></View>
            </Body>
            <Footer>
              {(() => { const n = Object.values(followed).filter(Boolean).length; return (
                <>
                  <Text style={{ color: colors.mute, textAlign: 'center', fontSize: 14, fontWeight: '600', marginBottom: 6 }}>{n} followed</Text>
                  <GradientButton label="Continue" onPress={next} disabled={n < 3} fullWidth />
                  <TextLink label="Skip for now" onPress={next} />
                </>
              ); })()}
            </Footer>
          </>
        )}

        {/* ------------------------------------------------ Limit (58) */}
        {phase === 'limit' && (
          <>
            <StepHeader step={6} onBack={back} />
            <Body>
              <View style={{ marginTop: 18 }}><H1>Set a monthly limit</H1><Sub>Gifts are fun and should stay that way. Pick a limit now. You can lower it instantly later.</Sub></View>
              <View style={{ gap: 10, marginTop: 22 }} accessibilityRole="radiogroup">
                {(isMinor
                  ? [{ v: 1000 as number | null, t: naira(1000) + ' a month', b: 'About 5 small Gifts' }, { v: 2000, t: naira(2000) + ' a month', b: 'Set with a parent' }, { v: 5000, t: naira(5000) + ' a month', b: 'Needs parent approval' }]
                  : [{ v: 5000 as number | null, t: naira(5000) + ' a month', b: 'About 25 small Gifts' }, { v: 20000, t: naira(20000) + ' a month', b: 'Most fans pick this' }, { v: 50000, t: naira(50000) + ' a month', b: 'For regular supporters' }, { v: null, t: 'No limit', b: 'You can add one any time in Settings' }]
                ).map((o) => (
                  <ChoiceCard key={String(o.v)} title={o.t} body={o.b} selected={limit === o.v} onPress={() => { impact('selection'); setLimit(o.v); }} />
                ))}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20, gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Remind me when I reach 80%</Text>
                  <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 2 }}>A calm heads-up, not a block</Text>
                </View>
                <Switch value={remind} onValueChange={(v) => { impact('selection'); setRemind(v); }} trackColor={{ true: colors.teal, false: colors.panel2 }} thumbColor="#fff" ios_backgroundColor={colors.panel2} />
              </View>
              <View style={{ marginTop: 16 }}><Note icon="time-outline">Raising a limit later takes effect after 24 hours. Lowering it is instant.</Note></View>
            </Body>
            <Footer><GradientButton label="Save limit and continue" onPress={saveLimit} loading={busy} disabled={busy} fullWidth /></Footer>
          </>
        )}

        {/* ------------------------------------------------ Notifications (59) */}
        {phase === 'notify' && (
          <>
            <StepHeader step={6} onBack={back} />
            <Body>
              <HeroTile icon="notifications-outline" />
              <H1 center>Stay in the loop</H1>
              <Sub center>Choose what is worth a buzz. You will see a system prompt next.</Sub>
              <View style={{ marginTop: 22 }}>
                {([
                  ['live', 'heart', 'Your Favorites go live', 'Only the ones you follow'],
                  ['replies', 'chatbox-outline', 'Replies and mentions', 'When someone talks to you'],
                  ['giveaways', 'ticket-outline', 'Giveaways and results', 'Entries closing and winners'],
                  ['rivalry', 'flame', 'Rivalry updates', 'Off unless you opt in to Rivalry'],
                  ['quiet', 'moon-outline', 'Quiet hours', 'No alerts 10pm to 7am'],
                ] as const).filter(([k]) => !(isMinor && k === 'rivalry')).map(([k, ic, t, b], i, arr) => (
                  <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, borderBottomWidth: i === arr.length - 1 ? 0 : 1, borderBottomColor: colors.line }}>
                    <Ionicons name={ic as any} size={22} color={colors.text} style={{ width: 26 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{t}</Text>
                      <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 1 }}>{b}</Text>
                    </View>
                    <Switch value={notif[k]} onValueChange={(v) => { impact('selection'); setNotif((n) => ({ ...n, [k]: v })); }} trackColor={{ true: colors.teal, false: colors.panel2 }} thumbColor="#fff" ios_backgroundColor={colors.panel2} />
                  </View>
                ))}
              </View>
            </Body>
            <Footer>
              <GradientButton label="Allow notifications" onPress={() => allowNotifications(true)} loading={busy} disabled={busy} fullWidth />
              <TextLink label="Not now" onPress={() => allowNotifications(false)} />
            </Footer>
          </>
        )}

        {/* ------------------------------------------------ Favorite payment */}
        {phase === 'role' && (
          <>
            <StepHeader step={6} onBack={back} />
            <Body>
              <HeroTile icon="ribbon-outline" />
              <H1 center>Become a Favorite</H1>
              <Sub center>A one-time payment sets up your Favorite page. Prefer to wait? You can earn it free later from your upgrade checklist.</Sub>
              <View style={{ marginTop: 22 }}><Note icon="information-circle-outline" tone="gold">After payment you are a Favorite. Identity verification (KYC) is optional and can be done later from Dashboard, to unlock payouts.</Note></View>
            </Body>
            <Footer>
              <GradientButton label="Pay and become a Favorite" icon="card-outline" onPress={startFavoritePurchase} loading={busy} disabled={busy} fullWidth />
              <GradientButton label="I have paid, confirm" variant="ghost" onPress={confirmFavoritePurchase} disabled={busy} fullWidth />
              <TextLink label="Continue as a Fan for now" onPress={next} />
            </Footer>
          </>
        )}

        {/* ------------------------------------------------ All set (62) / Page ready (61) */}
        {phase === 'done' && (isFavorite ? (
          <>
            <Body>
              <HeroTile icon="ribbon" />
              <H1 center>Your page is live</H1>
              <Sub center>Fans can find you by your specialties. Three steps help you get your first supporters.</Sub>
              <View style={{ gap: 10, marginTop: 22 }}>
                <InfoRow title="Profile and specialties" trailing="Done" done />
                <InfoRow title="Post your first Moment" trailing="2 min" done={false} active onPress={() => complete('/new-post')} />
                <InfoRow title="Choose your Gifts" trailing="Optional" done={false} onPress={() => complete('/dashboard')} />
                <InfoRow title="Add a payout account" trailing="To cash out" done={false} onPress={() => complete('/dashboard')} />
              </View>
              <View style={{ marginTop: 14 }}><Note>Rankings depend on activity and community, not on what fans spend.</Note></View>
            </Body>
            <Footer>
              <GradientButton label="Post a Moment" onPress={() => complete('/new-post')} loading={busy} disabled={busy} fullWidth />
              <TextLink label="Go to my page" onPress={() => complete('/dashboard')} />
            </Footer>
          </>
        ) : (
          <>
            <Body>
              <HeroTile icon="checkmark" tone="teal" />
              <H1 center>{`You are in, ${firstName}`}</H1>
              <Sub center>Here are three things to try first.</Sub>
              <View style={{ gap: 10, marginTop: 22 }}>
                <InfoRow icon="play-circle-outline" title="Watch a Moment" trailing="Swipe up" />
                <InfoRow icon="chatbox-outline" title="Join a thread" trailing="Tap a comment" />
                <InfoRow icon="gift-outline" title="Send your first Gift" trailing="From ₦100" />
              </View>
              <View style={{ marginTop: 14 }}><Note icon="card-outline">Tokens are for sending Gifts. They cannot be withdrawn or sold, and spending never changes anyone's rank.</Note></View>
              {bioAvail && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 }}>
                  <IconWell name="finger-print-outline" />
                  <Text style={{ flex: 1, color: colors.text, fontSize: 15, fontWeight: '600' }}>Lock Rally with Face ID or fingerprint</Text>
                  <Switch value={bioEnabled} onValueChange={(v) => { impact('selection'); setBioEnabled(v); }} trackColor={{ true: colors.teal, false: colors.panel2 }} thumbColor="#fff" ios_backgroundColor={colors.panel2} />
                </View>
              )}
            </Body>
            <Footer><GradientButton label="Start exploring" onPress={() => complete('/home')} loading={busy} disabled={busy} fullWidth /></Footer>
          </>
        ))}
      </KeyboardAvoidingView>
    </Screen>
  );
}
