import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { Page, Group, Row, Note } from '@/components/studio/Kit';
import { GradientButton, TextField } from '@/components/ui';
import { getApiUrl, setApiUrl, hasBakedUrl } from '@/lib/config';
import { useNetwork } from '@/hooks/useNetwork';

/**
 * Connection settings — lets the app talk to a Rally server even when the
 * build had no EXPO_PUBLIC_API_URL baked in (the cause of the old
 * "you're offline" banner on real devices).
 */
export default function ConnectionScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { recheck } = useNetwork();
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    getApiUrl().then(setUrl);
  }, []);

  const test = async (candidate?: string) => {
    const target = (candidate ?? url).trim().replace(/\/$/, '');
    if (!target) {
      setStatus({ ok: false, msg: 'Enter a server URL first, e.g. https://api.yourdomain.com' });
      return;
    }
    setTesting(true);
    setStatus(null);
    let t: ReturnType<typeof setTimeout> | undefined;
    try {
      const ctrl = new AbortController();
      t = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(target + '/health', { signal: ctrl.signal });
      clearTimeout(t);
      if (res.ok) setStatus({ ok: true, msg: 'Connected — server is healthy.' });
      else setStatus({ ok: false, msg: 'Server responded with error ' + res.status + '.' });
    } catch {
      if (t) clearTimeout(t);
      setStatus({ ok: false, msg: 'Could not reach that server. Check the URL and your network.' });
    } finally {
      setTesting(false);
    }
  };

  const save = async () => {
    await setApiUrl(url);
    await recheck();
    setStatus({ ok: true, msg: 'Saved. The app will use this server.' });
  };

  return (
    <Page title="Server connection">
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>
        {hasBakedUrl()
          ? 'This build already has a server configured. You can override it below if you run your own backend.'
          : 'This build has no baked-in server. Enter the address of your Rally backend so the app can connect.'}
      </Text>
      <TextField label="Server URL" value={url} onChangeText={setUrl} placeholder="https://api.yourdomain.com" autoCapitalize="none" autoCorrect={false} keyboardType="url" accessibilityLabel="Server URL" />
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
        <View style={{ flex: 1 }}><GradientButton label={testing ? 'Testing...' : 'Test connection'} onPress={() => test()} loading={testing} disabled={testing} fullWidth /></View>
        <View style={{ flex: 1 }}><GradientButton label="Save" variant="ghost" onPress={save} fullWidth /></View>
      </View>
      {status && <View style={{ marginTop: 14 }} accessibilityLiveRegion="polite"><Note icon={status.ok ? 'checkmark-circle-outline' : 'alert-circle-outline'} tone={status.ok ? 'teal' : 'gold'}>{status.msg}</Note></View>}
      <View style={{ marginTop: 18 }}><Group><Row icon="notifications-outline" title="App permissions" onPress={() => router.push('/permissions')} last /></Group></View>
      <Text style={{ color: colors.dim, fontSize: 12.5, lineHeight: 18, marginTop: 14 }}>Tip: for local testing on the same Wi-Fi, use your computer's IP like http://192.168.1.20:4000</Text>
    </Page>
  );
}
