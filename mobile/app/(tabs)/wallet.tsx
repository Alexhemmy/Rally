import { Redirect } from 'expo-router';
/** The Wallet tab is the Wallet screen (259). */
export default function WalletRedirect() { return <Redirect href={'/wallet' as any} />; }
