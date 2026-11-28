/** Parent control editor (used by Parent view rows). Minimal: sets one field via PUT. */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Pills } from '@/components/studio/Kit';
import { api } from '@/lib/api';

const OPTS: Record<string, { label: string; value: string }[]> = {
  time: [30, 60, 90, 120].map((m) => ({ label: m >= 60 ? `${m / 60}h${m % 60 ? ' 30m' : ''}` : `${m}m`, value: String(m) })),
  spend: [1000, 2000, 5000, 10000].map((n) => ({ label: '₦' + n.toLocaleString(), value: String(n) })),
  messages: [{ label: 'Nobody', value: 'nobody' }, { label: 'People they follow', value: 'followers' }],
  quiet: [{ label: '9pm to 7am', value: '21-07' }, { label: '10pm to 6am', value: '22-06' }],
};
export default function GuardianLimit() {
  const router = useRouter();
  const { id, field } = useLocalSearchParams<{ id: string; field: string }>();
  const o = OPTS[field || 'time'] || OPTS.time; const [v, setV] = useState(o[0].value); const [busy, setBusy] = useState(false);
  async function save() { setBusy(true); try { await api(`/api/guardian/children/${id}/controls`, { method: 'PUT', body: JSON.stringify({ [field || 'time']: v }) }); router.back(); } catch (e: any) { Alert.alert('Could not save', e.message || ''); } finally { setBusy(false); } } // TODO(api)
  return <Page title="Set limit" footer={<Footer label="Save" onPress={save} loading={busy} />}><Pills value={v} onChange={setV} options={o} /></Page>;
}
