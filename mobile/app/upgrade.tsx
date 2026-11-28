/** Become a Favorite - Rally design (screen 21). Community standing only: money never counts. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { Progress } from '@/components/studio/Kit2';
import { Card, MsgBar, Msg, Ring } from '@/components/studio/Kit3';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import { useHaptics } from '@/hooks/useHaptics';

type Detail = { value?: string; current?: number; target?: number; hint?: string };
type ProgressData = { signals: Record<string, boolean>; passed: number; total: number; eligible: boolean; details?: Record<string, Detail> };

const LABELS: Record<string, string> = {
  accountAge30Days: 'Account age',
  verifiedAdult: 'Identity and age 18+',
  tenPublished: 'Published work',
  hundredFollowers: 'Verified followers',
  fiftyEngagers: 'Engagement reach',
  noStrikes: 'Community standing',
  profileQuality: 'Profile quality',
};

export default function BecomeFavoriteScreen() {
  const { colors } = useTheme();
  const { impact } = useHaptics();
  // Existing endpoint. TODO(api): optional `details` per signal ({ value, current, target, hint }) is assumed.
  const q = useApi<ProgressData>('/api/upgrades/progress');
  const p = q.data;
  const [pitch, setPitch] = useState('');
  const [samples, setSamples] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const [submitting, setSubmitting] = useState(false);

  async function apply() {
    if (pitch.trim().length < 50) { setMsg({ type: 'error', text: 'Your note needs at least 50 characters.' }); return; }
    setMsg(null); setSubmitting(true); impact('medium');
    try {
      await api('/api/upgrades/request', { method: 'POST', body: JSON.stringify({ pitch: pitch.trim(), samples: samples.split(/[\n,]/).map((s) => s.trim()).filter(Boolean) }) });
      setMsg({ type: 'success', text: 'Request sent. Reviewers will be in touch.' });
      setPitch(''); setSamples(''); impact('success');
    } catch (e: any) { setMsg({ type: 'error', text: e.message || 'Could not send your request.' }); }
    finally { setSubmitting(false); }
  }

  const left = p ? Math.max(0, p.total - p.passed) : 0;
  const canSend = !!p?.eligible && pitch.trim().length >= 50;

  return (
    <Page title="" onRefresh={q.reload} refreshing={q.loading}
      footer={p ? <Footer label="Request Favorite status" onPress={apply} loading={submitting} disabled={!canSend} /> : undefined}>
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 30, fontWeight: '900', letterSpacing: -0.7, marginTop: 14 }}>Become a Favorite</Text>
      <Text style={{ color: colors.mute, fontSize: 15.5, lineHeight: 22, marginTop: 8 }}>Grow your audience and work on Rally. When every signal is green you can ask for review.</Text>
      <MsgBar msg={msg} />

      {q.loading && !p ? <Loading /> : q.error && !p ? <Failed message={q.error} onRetry={q.reload} /> : p && (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 18 }}>
            <Ring done={p.passed} total={p.total} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800' }}>{p.eligible ? 'Ready to apply' : 'Almost there'}</Text>
              <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 2 }}>
                {p.eligible ? 'Every signal is green. Tell reviewers about your work below.' : `${left} ${left === 1 ? 'signal' : 'signals'} left.`}
              </Text>
            </View>
          </View>

          <Card style={{ paddingVertical: 4 }}>
            {Object.entries(p.signals).map(([key, ok], i, arr) => {
              const d = p.details?.[key];
              const showBar = !ok && d?.current != null && d?.target;
              return (
                <View key={key} accessible accessibilityLabel={`${LABELS[key] ?? key}: ${ok ? 'done' : 'not yet'}${d?.value ? `, ${d.value}` : ''}`} style={{ paddingVertical: 12, borderBottomWidth: i === arr.length - 1 ? 0 : 1, borderBottomColor: colors.line }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 28 }}>
                    <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? colors.teal : 'transparent', borderWidth: ok ? 0 : 2, borderColor: colors.gold }}>
                      {ok && <Ionicons name="checkmark" size={15} color={colors.onTeal} />}
                    </View>
                    <Text style={{ flex: 1, color: colors.text, fontSize: 16, fontWeight: '700' }}>{LABELS[key] ?? key}</Text>
                    {!!d?.value && <Text style={{ color: colors.mute, fontSize: 14.5 }}>{d.value}</Text>}
                    {!d?.value && showBar && <Text style={{ color: colors.mute, fontSize: 14.5 }}>{d!.current} / {d!.target}</Text>}
                  </View>
                  {showBar && <View style={{ marginLeft: 36, marginTop: 8 }}><Progress tone="teal" pct={(Number(d!.current) / Number(d!.target)) * 100} /></View>}
                  {!ok && !!d?.hint && <Text style={{ color: colors.mute, fontSize: 13, marginLeft: 36, marginTop: 6 }}>{d.hint}</Text>}
                </View>
              );
            })}
          </Card>

          <View style={{ marginTop: 14 }}><Note>Money never counts. Tokens bought and Gifts sent do not help you qualify.</Note></View>

          {p.eligible && (
            <View style={{ marginTop: 16 }}>
              <TextField label="Why you? (at least 50 characters)" value={pitch} onChangeText={setPitch} multiline maxLength={600} placeholder="Tell reviewers about your work" style={{ minHeight: 100, textAlignVertical: 'top' }} />
              <View style={{ height: 10 }} />
              <TextField label="Sample links (optional)" value={samples} onChangeText={setSamples} autoCapitalize="none" autoCorrect={false} placeholder="https://..., https://..." />
            </View>
          )}
        </>
      )}
    </Page>
  );
}
