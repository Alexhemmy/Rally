/** Back soon: maintenance - Rally design (screen 248). ?back=14:00 */
import { Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusScreen } from '@/components/StatusScreen';

export default function Maintenance() {
  const router = useRouter(); const { back, status } = useLocalSearchParams<{ back?: string; status?: string }>();
  return <StatusScreen icon="time-outline" title="Back soon" body={`Rally is updating. Your Tokens and Gifts are safe.${back ? ` We expect to be back by ${back}.` : ''}`} primary="Check again" onPrimary={() => router.replace('/' as any)} secondary="Status page" onSecondary={() => status && Linking.openURL(status)} />;
}
