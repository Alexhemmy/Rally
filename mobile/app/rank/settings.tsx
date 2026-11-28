/** Opt out of ranking - Rally design (screen 222) */
import { useEffect, useState } from 'react';
import { Page, Group, ToggleRow, Note, Loading } from '@/components/studio/Kit';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function RankSettings() {
  const q = useApi<any>('/api/rankings/me/settings'); // TODO(api): { showInRankings, showOnPage }
  const [a, setA] = useState(true); const [b, setB] = useState(true);
  useEffect(() => { if (q.data) { setA(q.data.showInRankings !== false); setB(q.data.showOnPage !== false); } }, [q.data]);
  const save = (next: { showInRankings: boolean; showOnPage: boolean }) => act('/api/rankings/me/settings', 'PUT', next, 'Ranking');
  return (
    <Page title="Ranking settings">
      {q.loading && !q.data ? <Loading /> : <Group>
        <ToggleRow icon="trophy-outline" title="Show me in rankings" value={a} onChange={(v) => { setA(v); save({ showInRankings: v, showOnPage: b }); }} />
        <ToggleRow icon="eye-outline" title="Show my rank on my page" value={b} onChange={(v) => { setB(v); save({ showInRankings: a, showOnPage: v }); }} last />
      </Group>}
      <Note>Turning rankings off removes you from public lists. You can come back any time and keep your history.</Note>
    </Page>
  );
}
