/** Moment details: authorship and AI labels - Rally design (screen 235) */
import { Page, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { useLocalSearchParams } from 'expo-router';
import { useApi } from '@/lib/useApi';

export default function MomentDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/moments/${id}`); // existing; TODO(api): provenance { madeBy, recordedWith, aiEdits, sound }
  const m = q.data?.moment || q.data || {}; const p = m.provenance || {};
  return (
    <Page title="Moment details">
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <Group>
          <Row icon="person-outline" title="Made by" value={p.madeBy || m.favorite?.displayName || m.authorName} />
          <Row icon="camera-outline" title="Recorded" value={p.recordedWith || 'Not recorded'} />
          <Row icon="sparkles-outline" title="AI edits" value={p.aiEdits || 'None'} />
          <Row icon="pulse-outline" title="Sound" value={p.sound || 'Original'} last />
        </Group>
        <Note>Moments with AI-made parts show a label. Mixed or unclear sources are marked.</Note>
      </>)}
    </Page>
  );
}
