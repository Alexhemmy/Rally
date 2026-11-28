/** De-escalation: "This got heated" - Rally design (screen 215). ?heat=&until= */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';

export default function Heated() {
  const router = useRouter(); const { heat, until } = useLocalSearchParams<{ heat?: string; until?: string }>();
  return (
    <Page title="Cool down" footer={<Footer label="OK" onPress={() => router.back()} />}>
      <Hero icon="flame" tone="coral" title="This got heated" body={`Heat is at level ${heat || 4}. The channel is slowed to 1 message a minute.`} />
      <KV rows={[['Posting', '1 per minute'], ['Gifts', 'Paused'], ['Ends', until || 'In 30 minutes']]} />
      <Note>A moderator is watching. Repeated rule breaks can end the Rivalry.</Note>
    </Page>
  );
}
