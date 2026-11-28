/** Log in - Rally design (screen 69 "Welcome back")
 * Phone or email + password, optional two-factor challenge.
 */
import { useState } from 'react';
import { Text, StyleSheet, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { api, setToken } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { GradientButton, TopBar, TextField, Segmented } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { useSounds } from '@/hooks/useSounds';

type Mode = 'phone' | 'email';

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { impact } = useHaptics();
  const { success, error } = useSounds();

  const [mode, setMode] = useState<Mode>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  // Two-factor challenge
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState('');

  const identity = mode === 'email' ? email.trim() : phone.replace(/\s/g, '');
  const ready = !!identity && !!password;

  async function submit() {
    setLoading(true);
    setErr('');
    impact('medium');
    try {
      // TODO(api): the phone sign-in field name is assumed. Email sign-in is the existing endpoint.
      const body = mode === 'email' ? { email: identity, password } : { phone: '+234' + identity.replace(/^0/, ''), password };
      const res = await api<{ token: string } & { twoFactorRequired?: boolean; challengeToken?: string }>('/api/auth/login', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify(body),
      });
      if (res.twoFactorRequired && res.challengeToken) {
        setChallenge(res.challengeToken);
        return;
      }
      setToken(res.token);
      success();
      impact('success');
      router.replace('/home' as any);
    } catch (e: any) {
      error();
      impact('error');
      setErr(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function verify2fa() {
    if (code.length < 6) return;
    setLoading(true);
    setErr('');
    impact('medium');
    try {
      const res = await api<{ token: string }>('/api/auth/login/2fa', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ challengeToken: challenge, code }),
      });
      setToken(res.token);
      success();
      impact('success');
      router.replace('/home' as any);
    } catch (e: any) {
      error();
      impact('error');
      setErr(e.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  }

  // ───────────────── Two-factor challenge view ─────────────────
  if (challenge) {
    return (
      <Screen scroll enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
        <TopBar onBack={() => { setChallenge(null); setCode(''); setErr(''); }} />
        <Text style={[styles.h1, { color: colors.text }]} accessibilityRole="header">Two-factor check</Text>
        <Text style={[styles.sub, { color: colors.mute }]}>
          Enter the 6-digit code from your authenticator app, or one recovery code (works once).
        </Text>
        <TextField
          label="Code"
          value={code}
          onChangeText={setCode}
          placeholder="123456"
          keyboardType="number-pad"
          maxLength={8}
          autoFocus
          error={err || undefined}
          style={{ letterSpacing: 4, fontVariant: ['tabular-nums'] }}
        />
        <GradientButton label="Verify" onPress={verify2fa} loading={loading} disabled={loading || code.length < 6} fullWidth />
      </Screen>
    );
  }

  // ───────────────── Main login view ─────────────────
  return (
    <Screen scroll enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar onBack={() => (router.canGoBack() ? router.back() : router.replace('/intro' as any))} />
      <Text style={[styles.h1, { color: colors.text }]} accessibilityRole="header">Welcome back</Text>
      <Text style={[styles.sub, { color: colors.mute }]}>Log in with your phone number or email.</Text>

      <Segmented<Mode>
        value={mode}
        onChange={(m) => { setMode(m); setErr(''); }}
        options={[{ value: 'phone', label: 'Phone' }, { value: 'email', label: 'Email' }]}
      />

      {mode === 'phone' ? (
        <TextField
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          placeholder="803 555 0142"
          keyboardType="phone-pad"
          autoComplete="tel"
          left={
            <View style={styles.cc}>
              <View style={[styles.flag, { backgroundColor: colors.panel2 }]}><Text style={{ color: colors.text, fontSize: 10, fontWeight: '800' }}>NG</Text></View>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] }}>+234</Text>
              <View style={[styles.sep, { backgroundColor: colors.line }]} />
            </View>
          }
        />
      ) : (
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
      )}

      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry={!show}
        autoComplete="password"
        error={err || undefined}
        right={
          <Pressable onPress={() => setShow((v) => !v)} hitSlop={12} accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'}>
            <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={21} color={colors.mute} />
          </Pressable>
        }
      />

      <Pressable onPress={() => router.push('/forgot-password' as any)} hitSlop={10} style={styles.forgot} accessibilityRole="link">
        <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 13.5 }}>Forgot password?</Text>
      </Pressable>

      <GradientButton label="Log in" onPress={submit} loading={loading} disabled={loading || !ready} fullWidth />

      <View style={styles.or}>
        <View style={[styles.line, { backgroundColor: colors.line }]} />
        <Text style={{ color: colors.dim, fontSize: 12.5, fontWeight: '600' }}>or</Text>
        <View style={[styles.line, { backgroundColor: colors.line }]} />
      </View>

      {/* TODO(auth): wire Google and Apple sign-in (expo-auth-session / expo-apple-authentication). */}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}><GradientButton label="Google" variant="secondary" icon="logo-google" onPress={() => setErr('Google sign-in is coming soon.')} fullWidth /></View>
        <View style={{ flex: 1 }}><GradientButton label="Apple" variant="secondary" icon="logo-apple" onPress={() => setErr('Apple sign-in is coming soon.')} fullWidth /></View>
      </View>

      <View style={styles.foot}>
        <Text style={{ color: colors.mute, fontSize: 13.5 }}>New to Rally? </Text>
        <Pressable onPress={() => router.push('/role' as any)} hitSlop={10} accessibilityRole="link">
          <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 13.5 }}>Create an account</Text>
        </Pressable>
      </View>
      <Text style={[styles.note, { color: colors.dim }]}>Rally never asks for your password or a code in a message.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -0.5, marginTop: 14 },
  sub: { fontSize: 15, lineHeight: 21, fontWeight: '500', marginTop: 8, marginBottom: 20 },
  cc: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flag: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5 },
  sep: { width: 1, height: 24, marginLeft: 4 },
  forgot: { alignSelf: 'flex-end', minHeight: 36, justifyContent: 'center', marginTop: -4, marginBottom: 12 },
  or: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  line: { flex: 1, height: 1 },
  foot: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24, minHeight: 44 },
  note: { fontSize: 12, textAlign: 'center', marginTop: 4, lineHeight: 17 },
});
