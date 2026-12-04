/** Real video trimming via react-native-video-trim (ffmpeg-backed, dev build only).
 * Falls back to null in Expo Go or if the native module is unavailable,
 * so the caller can keep using playback-range trimming.
 */
type TrimModule = { RNVideoTrimmer?: { trim?: Function } };

let mod: TrimModule | null = null;
let tried = false;

function loadModule(): TrimModule | null {
  if (tried) return mod;
  tried = true;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    mod = require('react-native-video-trim');
    return mod;
  } catch {
    mod = null;
    return null;
  }
}

export function nativeTrimAvailable(): boolean {
  const m = loadModule();
  return !!(m && m.RNVideoTrimmer && typeof m.RNVideoTrimmer.trim === 'function');
}

/** Trim a local video file. Returns the new file URI, or null when unavailable/failed.
 * startTimeMs/endTimeMs are absolute positions in the source clip.
 */
export async function trimVideoNative(uri: string, startTimeMs: number, endTimeMs: number): Promise<string | null> {
  if (!nativeTrimAvailable() || endTimeMs - startTimeMs < 500) return null;
  try {
    const m = loadModule()!;
    const res: any = await (m.RNVideoTrimmer!.trim as Function)(uri, {
      startTime: Math.round(startTimeMs),
      endTime: Math.round(endTimeMs),
    });
    // The library resolves with the output path (string) or an object with it.
    const out = typeof res === 'string' ? res : res?.outputPath || res?.path || res?.uri || null;
    return out;
  } catch {
    return null;
  }
}
