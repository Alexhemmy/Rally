/** Register - Rally design (mockups 10, 11, then 71-72)
 * Create your account (phone or email + date of birth) -> Enter the code -> Before you start (consent)
 * -> Account created. Role comes from the role screen. Under 18 turns Safe mode on automatically.
 * The account is created after consent with the existing /api/auth/register.
 * TODO(api): POST /api/auth/verify/send and /api/auth/verify/confirm are assumed (code check before sign-up).
 */
import { useEffect, useMemo, useState } from 'react';
import { Text, StyleSheet, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { GradientButton, TopBar, Note, CheckRow } from '@/components/ui';
import { AuthTitle, AuthSegmented, AuthField, CountryPrefix, OrDivider, SocialRow, OtpBoxes, Keypad } from '@/components/auth/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api, setToken } from '@/lib/api';
import { useSounds } from '@/hooks/useSounds';
import { useHaptics } from '@/hooks/useHaptics';

type Mode = 'phone' | 'email';

function strength(pw: string) {
  let n = 0;
  if (pw.length >= 8) n++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) n++;
  if (/\d/.test(pw)) n++;
  if (/[^A-Za-z0-9]/.test(pw)) n++;
  return n; // 0-4
}

/** DD / MM / YYYY from digits, and age in years (null if incomplete or invalid) */
function formatDob(raw: string) {
  const d = raw.replace(/\D/g, '').slice(0, 8);
  const parts = [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean);
  return parts.join(' / ');
}
function ageFrom(dob: string): number | null {
  const d = dob.replace(/\D/g, '');
  if (d.length !== 8) return null;
  const day = +d.slice(0, 2), mon = +d.slice(2, 4), yr = +d.slice(4, 8);
  const born = new Date(yr, mon - 1, day);
  if (born.getFullYear() !== yr || born.getMonth() !== mon - 1 || born.getDate() !== day) return null;
  const now = new Date();
  let age = now.getFullYear() - yr;
  if (now < new Date(now.getFullYear(), mon - 1, day)) age--;
  return age;
}

const RESEND_SECONDS = 30; // TODO(api): use the cooldown the server returns
const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

export default function RegisterScreen() {
  const router = useRouter();
  const { role: roleParam } = useLocalSearchParams<{ role?: string }>();
  const role = roleParam === 'FAVORITE' ? 'FAVORITE' : 'FAN';
  const { colors } = useTheme();
  const { success, error: errSound } = useSounds();
  const { impact } = useHaptics();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1 details, 2 code, 3 consent, 4 done
  const [mode, setMode] = useState<Mode>('phone');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [dob, setDob] = useState('');
  const [terms, setTerms] = useState(false);
  const [adult13, setAdult13] = useState(false);
  const [tokens, setTokens] = useState(false);
  const [offers, setOffers] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [verifyToken, setVerifyToken] = useState<string | undefined>();
  const [wait, setWait] = useState(0);

  const score = strength(password);
  const age = ageFrom(dob);
  const ident = mode === 'email' ? email.trim() : phone.replace(/\s/g, '');
  const emailOk = mode === 'phone' || /^\S+@\S+\.\S+$/.test(email.trim());
  const phoneDigits = phone.replace(/\D/g, '').replace(/^0/, '');
  const identOk = mode === 'email' ? emailOk && !!email.trim() : phoneDigits.length >= 10;
  const step1Ready = identOk && password.length >= 8 && age !== null && age >= 13;
  const fullPhone = '+234' + phoneDigits;

  // Shown masked on the code screen, e.g. +234 803 ••• 0142
  const masked = mode === 'email'
    ? email.trim().replace(/^(.).*(@.*)$/, '$1•••$2')
    : phoneDigits.length >= 10 ? `+234 ${phoneDigits.slice(0, 3)} ••• ${phoneDigits.slice(-4)}` : fullPhone;

  const dobError = useMemo(() => {
    if (dob.replace(/\D/g, '').length < 8) return undefined;
    if (age === null) return 'Enter a real date, like 14 / 03 / 1998.';
    if (age < 13) return 'You must be 13 or older to use Rally.';
    return undefined;
  }, [dob, age]);

  const hint = ['Use at least 8 characters.', 'Add numbers and mixed case.', 'Good. Add a symbol to make it strong.', 'Good. Add a symbol to make it strong.', 'Strong password.'][score];

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function sendCode() {
    setLoading(true);
    setErr('');
    impact('medium');
    try {
      // TODO(api): assumed endpoint; sends a 6-digit code to the phone or email
      await api('/api/auth/verify/send', { method: 'POST', skipAuth: true, body: JSON.stringify(mode === 'email' ? { email: ident } : { phone: fullPhone }) });
      setCode('');
      setCodeErr('');
      setWait(RESEND_SECONDS);
      setStep(2);
    } catch (e: any) {
      errSound();
      impact('error');
      setErr(e.message || 'We could not send a code. Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function confirmCode(c: string) {
    setLoading(true);
    setCodeErr('');
    try {
      // TODO(api): assumed endpoint; may return a verificationToken to send with register
      const r = await api<{ verificationToken?: string }>('/api/auth/verify/confirm', { method: 'POST', skipAuth: true, body: JSON.stringify({ ...(mode === 'email' ? { email: ident } : { phone: fullPhone }), code: c }) });
      setVerifyToken(r?.verificationToken);
      impact('success');
      setStep(3);
    } catch (e: any) {
      errSound();
      impact('error');
      setCodeErr(e.message || 'That code is not right. Try again.');
      setCode('');
    } finally {
      setLoading(false);
    }
  }

  function digit(d: string) {
    if (loading || code.length >= 6) return;
    impact('selection');
    const next = code + d;
    setCode(next);
    setCodeErr('');
    if (next.length === 6) confirmCode(next);
  }

  async function submit() {
    setLoading(true);
    setErr('');
    impact('medium');
    const local = (mode === 'email' ? email.split('@')[0] : 'fan').replace(/[^a-zA-Z0-9]/g, '').slice(0, 14) || 'rally';
    try {
      // The profile step lets people choose their real name and handle; these are placeholders until then.
      const res = await api<{ token: string }>('/api/auth/register', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          // TODO(api): phone sign-up, birthDate, marketingOptIn and verificationToken fields are assumed.
          ...(mode === 'email' ? { email: email.trim() } : { phone: fullPhone }),
          password,
          handle: local.toLowerCase() + Math.floor(100 + Math.random() * 900),
          displayName: local,
          role,
          birthDate: dob.replace(/\D/g, ''),
          marketingOptIn: offers,
          ...(verifyToken ? { verificationToken: verifyToken } : {}),
        }),
      });
      setToken(res.token);
      success();
      impact('success');
      setStep(4);
    } catch (e: any) {
      errSound();
      impact('error');
      setErr(e.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  // ───────────────── Step 4: Account created ─────────────────
  if (step === 4) {
    return (
      <Screen scroll={false} enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.doneWrap}>
          <LinearGradient colors={['#1FB898', '#33D6B5']} style={styles.doneIcon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Ionicons name="checkmark" size={46} color="#06231D" />
          </LinearGradient>
          <Text style={[styles.doneTitle, { color: colors.text }]} accessibilityRole="header">Account created</Text>
          <Text style={[styles.doneBody, { color: colors.mute }]}>
            {mode === 'email' ? 'Your email ' : 'Your number '}
            <Text style={{ color: colors.text, fontWeight: '700' }}>{ident}</Text>
            {' is confirmed.\nNext, tell us your language and what you love.'}
          </Text>
          <View style={{ alignSelf: 'stretch', marginTop: 22 }}>
            <Note>You can change your language, interests and limits at any time in Settings.</Note>
          </View>
        </View>
        <View style={{ paddingBottom: 14 }}>
          <GradientButton
            label="Set up my profile"
            fullWidth
            onPress={() => router.replace((age !== null && age < 18 ? { pathname: '/teens/guardian', params: { role } } : { pathname: '/onboarding/interests', params: { role } }) as any)}
          />
        </View>
      </Screen>
    );
  }

  // ───────────────── Step 3: Before you start ─────────────────
  if (step === 3) {
    return (
      <Screen scroll enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
        <TopBar onBack={() => setStep(1)} right={null} />
        <AuthTitle title="Before you start" body="Please read and agree to continue." />

        <CheckRow
          checked={terms}
          onToggle={() => setTerms((v) => !v)}
          title="Terms of Use and Privacy Policy"
          body={
            <Text>
              I have read and agree.{' '}
              <Text accessibilityRole="link" style={{ color: colors.gold, fontWeight: '700' }} onPress={() => router.push('/terms' as any)}>Read Terms</Text>
              {' · '}
              <Text accessibilityRole="link" style={{ color: colors.gold, fontWeight: '700' }} onPress={() => router.push('/privacy' as any)}>Read Privacy Policy</Text>
            </Text>
          }
        />
        <CheckRow checked={adult13} onToggle={() => setAdult13((v) => !v)} title="I am 13 or older" body="Under 18? Safe mode turns on automatically." />
        <CheckRow checked={tokens} onToggle={() => setTokens((v) => !v)} title="I understand how Tokens work" body="Tokens are for sending Gifts. They cannot be withdrawn or sold." />
        <CheckRow checked={offers} onToggle={() => setOffers((v) => !v)} title="Send me tips and offers" body="Optional. You can turn this off any time." />

        <View style={{ marginTop: 16 }}>
          <Note icon="lock-closed-outline" tone="teal">You control your data. You can export or delete it at any time in Settings.</Note>
        </View>
        {!!err && <Text accessibilityLiveRegion="polite" style={[styles.err, { color: colors.coral }]}>{err}</Text>}

        <View style={{ flex: 1, minHeight: 24 }} />
        <View style={{ paddingBottom: 14 }}>
          <GradientButton label="Agree and continue" fullWidth loading={loading} disabled={loading || !(terms && adult13 && tokens)} onPress={submit} />
        </View>
      </Screen>
    );
  }

  // ───────────────── Step 2: Enter the code ─────────────────
  if (step === 2) {
    return (
      <Screen scroll={false} enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
        <TopBar onBack={() => setStep(1)} right={null} />
        <AuthTitle
          title="Enter the code"
          body={
            <Text>
              {`We sent a 6-digit code to `}
              <Text style={{ color: colors.text, fontWeight: '700' }}>{masked}</Text>
              {'. '}
              <Text accessibilityRole="link" accessibilityLabel={mode === 'email' ? 'Edit email' : 'Edit phone number'} style={{ color: colors.gold, fontWeight: '700' }} onPress={() => setStep(1)}>Edit</Text>
            </Text>
          }
        />
        <OtpBoxes value={code} error={!!codeErr} />
        {!!codeErr && <Text accessibilityLiveRegion="polite" style={[styles.err, { color: colors.coral, textAlign: 'center', marginTop: 12 }]}>{codeErr}</Text>}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={wait > 0 ? `Resend code in ${mmss(wait)}` : 'Resend code'}
          accessibilityState={{ disabled: wait > 0 || loading }}
          disabled={wait > 0 || loading}
          onPress={sendCode}
          style={styles.resend}
        >
          {wait > 0 ? (
            <Text style={{ color: colors.mute, fontSize: 15 }}>Resend code in <Text style={{ color: colors.text, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{mmss(wait)}</Text></Text>
          ) : (
            <Text style={{ color: colors.gold, fontSize: 15, fontWeight: '700' }}>Resend code</Text>
          )}
        </Pressable>
        <View style={{ flex: 1 }} />
        <View style={{ paddingBottom: 10, opacity: loading ? 0.5 : 1 }}>
          <Keypad onDigit={digit} onBackspace={() => { if (!loading) { impact('selection'); setCode((c) => c.slice(0, -1)); setCodeErr(''); } }} />
        </View>
      </Screen>
    );
  }

  // ───────────────── Step 1: Create your account ─────────────────
  return (
    <Screen scroll enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar onBack={() => router.back()} />
      <AuthTitle title="Create your account" body="One account for fans and Favorites. You can browse without one, but you need it to buy Tokens." />

      <AuthSegmented<Mode> value={mode} onChange={(m) => { setMode(m); setErr(''); }} options={[{ value: 'phone', label: 'Phone' }, { value: 'email', label: 'Email' }]} />

      {mode === 'email' ? (
        <AuthField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor={colors.dim}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          right={emailOk && email ? <Ionicons name="checkmark" size={20} color={colors.teal} /> : undefined}
        />
      ) : (
        <AuthField
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          placeholder="803 555 0142"
          keyboardType="phone-pad"
          autoComplete="tel"
          left={<CountryPrefix />}
        />
      )}

      <AuthField
        label="Date of birth"
        value={dob}
        onChangeText={(t) => setDob(formatDob(t))}
        placeholder="DD / MM / YYYY"
        keyboardType="number-pad"
        maxLength={14}
        error={dobError}
        hint="Used to keep younger fans safe. Never shown on your profile. You must be 13 or older."
        right={<Ionicons name="calendar-outline" size={22} color={colors.mute} />}
        style={{ fontVariant: ['tabular-nums'] }}
      />

      <AuthField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        secureTextEntry={!show}
        autoComplete="new-password"
        right={
          <Pressable onPress={() => setShow((v) => !v)} hitSlop={10} accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} style={styles.eye}>
            <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={21} color={colors.mute} />
          </Pressable>
        }
      />
      {!!password && (
        <View style={{ marginTop: -6, marginBottom: 14 }} accessible accessibilityLabel={`Password strength ${score} of 4. ${hint}`}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {[0, 1, 2, 3].map((n) => (
              <View key={n} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: n < score ? colors.teal : colors.line }} />
            ))}
          </View>
          <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 6 }}>{hint}</Text>
        </View>
      )}

      {!!err && <Text accessibilityLiveRegion="polite" style={[styles.err, { color: colors.coral, marginBottom: 8 }]}>{err}</Text>}
      <GradientButton label="Send code" fullWidth loading={loading} disabled={!step1Ready || loading} onPress={sendCode} style={{ marginTop: 8 }} />

      <OrDivider />
      {/* TODO(auth): wire Google and Apple sign-up (expo-auth-session / expo-apple-authentication). */}
      <SocialRow onPress={(p) => setErr(`${p} sign-up is coming soon.`)} />

      <Text style={[styles.legal, { color: colors.mute }]}>
        By continuing you agree to the{' '}
        <Text accessibilityRole="link" style={{ color: colors.text, fontWeight: '600' }} onPress={() => router.push('/terms' as any)}>Terms</Text>
        {' and '}
        <Text accessibilityRole="link" style={{ color: colors.text, fontWeight: '600' }} onPress={() => router.push('/privacy' as any)}>Privacy Policy</Text>
        {'. Tokens cannot be withdrawn or sold.'}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  err: { fontSize: 12.5, fontWeight: '600', marginTop: 10 },
  eye: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
  resend: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  legal: { fontSize: 13.5, lineHeight: 20, textAlign: 'center', marginTop: 24, marginBottom: 12, paddingHorizontal: 6 },
  doneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  doneIcon: { width: 92, height: 92, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { fontSize: 25, fontWeight: '800', letterSpacing: -0.5, marginTop: 22 },
  doneBody: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10 },
});
