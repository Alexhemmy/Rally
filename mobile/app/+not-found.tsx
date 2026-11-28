/** This page is gone - Rally design (screen 247) */
import { useRouter } from 'expo-router';
import { StatusScreen } from '@/components/StatusScreen';

export default function NotFound() {
  const router = useRouter();
  return <StatusScreen icon="search-outline" title="This page is gone" body="The link may be wrong, or the page was removed." primary="Go to Home" onPrimary={() => router.replace('/(tabs)/home' as any)} />;
}
