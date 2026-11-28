/** Fan-voted poll - Rally design (screen 219). One vote per fan. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Page, Footer, Loading, Failed } from '@/components/studio/Kit';
import { Progress } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function FanPoll() {
  const { colors } = useTheme(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/polls/${id}`); // TODO(api): { poll:{question,closesText,myVote,options:[{id,label,pct}]} }
  const p = q.data?.poll || q.data || {}; const opts: any[] = p.options || [];
  const [sel, setSel] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const voted = !!p.myVote;
  async function vote() { setBusy(true); const r = await act(`/api/polls/${id}/vote`, 'POST', { optionId: sel }, 'Vote'); setBusy(false); if (r !== undefined) q.reload(); }
  return (
    <Page title="Fan-voted" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label={voted ? 'You voted' : 'Vote'} onPress={vote} loading={busy} disabled={voted || !sel} link={p.closesText} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <Text style={{ color: colors.mute, fontSize: 14.5, marginVertical: 10 }}>{p.question}{p.question ? ' One vote per fan.' : ''}</Text>
        <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
          {opts.map((o) => { const on = (sel || p.myVote) === o.id; return (
            <Pressable key={o.id} disabled={voted} onPress={() => setSel(o.id)} accessibilityRole="radio" accessibilityState={{ selected: on, disabled: voted }} accessibilityLabel={`${o.label}, ${o.pct}%`}
              style={{ padding: 16, borderRadius: 18, backgroundColor: colors.panel, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 }}>{o.label}</Text><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{o.pct}%</Text></View>
              <Progress pct={o.pct} />
            </Pressable>); })}
        </View>
      </>)}
    </Page>
  );
}
