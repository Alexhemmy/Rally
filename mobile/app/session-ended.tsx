/** Session ended - Rally design (screen 245) */
import { useRouter } from 'expo-router';
import { Dialog, GhostButton } from '@/components/Dialog';
import { GradientButton } from '@/components/ui';

export default function SessionEnded() {
  const router = useRouter();
  return (
    <Dialog icon="lock-closed-outline" title="Session ended" body="For your safety we logged you out after 30 days. Log in to carry on.">
      <GradientButton label="Log in" onPress={() => router.replace('/login' as any)} fullWidth /><GhostButton label="Not now" onPress={() => router.replace('/(tabs)/home' as any)} />
    </Dialog>
  );
}
