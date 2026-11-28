/** Rate limited - Rally design (screen 246). ?minutes= */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Dialog } from '@/components/Dialog';
import { GradientButton } from '@/components/ui';

export default function SlowDown() {
  const router = useRouter(); const { minutes } = useLocalSearchParams<{ minutes?: string }>();
  return (
    <Dialog icon="time-outline" title="Slow down a little" body={`You sent a lot of requests. Try again in ${minutes || 2} minutes.`} onDismiss={() => router.back()}>
      <GradientButton label="OK" onPress={() => router.back()} fullWidth />
    </Dialog>
  );
}
