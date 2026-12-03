import { useCallback, useEffect, useState } from 'react';
import { storage } from './storage';

export type FeedPrefs = {
  autoplay: 'wifi' | 'always' | 'off';
  sound: boolean;
  captions: boolean;
  dataSaver: boolean;
  timeOrder: boolean;
  translate: boolean;
  sensitive: 'less' | 'standard';
  personalise: boolean;
};
export const DEFAULT_PREFS: FeedPrefs = { autoplay: 'always', sound: true, captions: true, dataSaver: false, timeOrder: true, translate: true, sensitive: 'less', personalise: true };
const KEY = 'rally_feed_prefs';

/** Feed and playback preferences. Stored on the device; TODO(api): sync to the account. */
export function useFeedPrefs() {
  const [prefs, setPrefs] = useState<FeedPrefs>(DEFAULT_PREFS);
  useEffect(() => {
    storage.getString(KEY).then((v) => { if (v) try { setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(v) }); } catch {} });
  }, []);
  const set = useCallback((p: Partial<FeedPrefs>) => {
    setPrefs((cur) => { const next = { ...cur, ...p }; storage.setString(KEY, JSON.stringify(next)); return next; });
  }, []);
  return { prefs, set };
}
