/** Motion, sound and haptics preferences (screens 260 and 262). Stored on the device; TODO(api): sync to the account.
 * `useApplyMotionPrefs()` runs once at the app root so the global sound and haptics switches follow the saved values. */
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { setHapticsEnabled } from '@/hooks/useHaptics';
import { setSoundsEnabled } from '@/hooks/useSounds';
import { storage } from './storage';

export type MotionPrefs = { reduceMotion: boolean; simpleGifts: boolean; stopAutoplay: boolean; giftSounds: boolean; haptics: 'off' | 'light' | 'strong'; quietOn: boolean; quietFrom: string; quietTo: string };
export const DEFAULT_MOTION: MotionPrefs = { reduceMotion: false, simpleGifts: false, stopAutoplay: false, giftSounds: true, haptics: 'light', quietOn: true, quietFrom: '22:00', quietTo: '07:00' };
const KEY = 'rally_motion_prefs';

export function applyMotion(p: MotionPrefs) { setSoundsEnabled(p.giftSounds); setHapticsEnabled(p.haptics !== 'off'); }

export function useMotionPrefs() {
  const [prefs, setPrefs] = useState<MotionPrefs>(DEFAULT_MOTION); const [ready, setReady] = useState(false);
  useEffect(() => {
    (async () => {
      let p = DEFAULT_MOTION;
      const v = await storage.getString(KEY);
      if (v) { try { p = { ...DEFAULT_MOTION, ...JSON.parse(v) }; } catch {} }
      else { try { if (await AccessibilityInfo.isReduceMotionEnabled()) p = { ...p, reduceMotion: true, simpleGifts: true, stopAutoplay: true }; } catch {} } // follow the phone setting on first run
      setPrefs(p); setReady(true);
    })();
  }, []);
  const set = useCallback((patch: Partial<MotionPrefs>) => {
    setPrefs((cur) => { const next = { ...cur, ...patch }; storage.setString(KEY, JSON.stringify(next)); applyMotion(next); return next; });
  }, []);
  return { prefs, set, ready };
}
export function useApplyMotionPrefs() {
  useEffect(() => { storage.getString(KEY).then((v) => { if (v) try { applyMotion({ ...DEFAULT_MOTION, ...JSON.parse(v) }); } catch {} }); }, []);
}

/** Gift animation tiers by Token price (screen 261). Size never changes comment order or rank. */
export type GiftTier = { tier: 1 | 2 | 3 | 4; label: string; body: string; seconds: number };
export function tierFor(tokens: number, simple = false): GiftTier {
  const t: GiftTier = tokens >= 500 ? { tier: 4, label: 'Tier 4 · 500 or more', body: 'Full-screen moment, 4 seconds, name shown', seconds: 4 } : tokens >= 100 ? { tier: 3, label: 'Tier 3 · 100 to 499', body: 'Half-screen burst, 3 seconds, chime', seconds: 3 } : tokens >= 20 ? { tier: 2, label: 'Tier 2 · 20 to 99', body: 'Corner burst, 2 seconds, soft chime', seconds: 2 } : { tier: 1, label: 'Tier 1 · under 20 Tokens', body: 'Small float, 1 second, no sound', seconds: 1 };
  return simple ? { ...t, body: 'Still card, fades after 2 seconds', seconds: 2 } : t;
}
