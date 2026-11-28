/** We could not open that link - Rally design (screen 250) */
import { useRouter } from 'expo-router';
import { StatusScreen } from '@/components/StatusScreen';

export default function LinkFailed() {
  const router = useRouter();
  return <StatusScreen icon="link-outline" title="We could not open that link" body="Open Rally to see this page, or search for it." primary="Open Rally" onPrimary={() => router.replace('/(tabs)/home' as any)} secondary="Go to Home" onSecondary={() => router.replace('/(tabs)/home' as any)} />;
}
