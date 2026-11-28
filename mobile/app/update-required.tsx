/** Please update Rally - Rally design (screen 249). ?url= store link */
import { Linking, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { StatusScreen } from '@/components/StatusScreen';

export default function UpdateRequired() {
  const { url } = useLocalSearchParams<{ url?: string }>();
  // TODO(release): replace with the real store listing links.
  const store = url || (Platform.OS === 'ios' ? 'https://apps.apple.com/' : 'https://play.google.com/store');
  return <StatusScreen icon="download-outline" title="Please update Rally" body="This version is too old to work safely. Update to carry on." primary="Update now" onPrimary={() => Linking.openURL(store)} />;
}
