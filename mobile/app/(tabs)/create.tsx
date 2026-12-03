/** Create slot
 * Center tab (+) opens the Post / Moment chooser (CreateSheet).
 * This screen is only a deep-link safety net.
 */
import { Redirect } from 'expo-router';

export default function CreateSlot() {
  return <Redirect href="/new-post" />;
}
