/** Right-to-left support (screens 177 and 178). Arabic needs a native reload after the direction changes. */
import { I18nManager } from 'react-native';
import * as Updates from 'expo-updates';

export const RTL_LANGS = ['العربية'];
export const isRtlLang = (l: string) => RTL_LANGS.includes(l);

/** Sets the layout direction. Returns true when an app reload is needed. */
export function applyDirection(lang: string): boolean {
  const rtl = isRtlLang(lang);
  if (I18nManager.isRTL === rtl) return false;
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  return true;
}
export async function reloadApp() {
  try { await Updates.reloadAsync(); } catch { /* TODO(rtl): in dev, reload manually */ }
}
