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

/** Probe which ffmpeg surfaces the native module exposes (dev build only). */
export function ffmpegSurface(): string {
  const m = loadModule();
  if (!m) return 'none';
  const keys = Object.keys(m);
  const inner = m.RNVideoTrimmer ? Object.keys(m.RNVideoTrimmer) : [];
  return keys.join(',') + (inner.length ? ' | ' + inner.join(',') : '');
}

type Exec = (args: string[]) => Promise<unknown>;

function findExec(): Exec | null {
  const m: any = loadModule();
  if (!m) return null;
  if (m.FFmpegKit && typeof m.FFmpegKit.executeWithArguments === 'function') {
    return async (args: string[]) => m.FFmpegKit.executeWithArguments(args);
  }
  if (m.RNVideoTrimmer && typeof (m.RNVideoTrimmer as any).exec === 'function') {
    return async (args: string[]) => (m.RNVideoTrimmer as any).exec(args);
  }
  return null;
}

export function ffmpegAvailable(): boolean {
  return findExec() !== null;
}

/** Encode a set of images (local file URIs) into an mp4 slideshow.
 * Each image shows for durationMs. Returns the output file URI, or null when
 * the native ffmpeg surface is unavailable (Expo Go) or encoding failed.
 */
export async function encodeSlideshowNative(
  imageUris: string[],
  opts: { width?: number; height?: number; durationMs?: number; onProgress?: (pct: number) => void } = {}
): Promise<string | null> {
  const exec = findExec();
  if (!exec || imageUris.length === 0) return null;
  const W = opts.width || 720;
  const H = opts.height || 1280;
  const perImage = opts.durationMs || 3000;
  try {
    const FS = require('expo-file-system/legacy');
    // Copy remote uploads to local files first (ffmpeg reads local paths only).
    const locals: string[] = [];
    for (let i = 0; i < imageUris.length; i++) {
      opts.onProgress?.(Math.round((i / imageUris.length) * 30));
      let u = imageUris[i];
      if (/^https?:/.test(u)) {
        const dl = await FS.downloadAsync(u, FS.cacheDirectory + 'slide-' + i + '.jpg');
        u = dl.uri;
      }
      locals.push(u.replace('file://', ''));
    }
    // concat demuxer list file
    let list = '';
    for (const l of locals) {
      list += 'file ' + String.fromCharCode(39) + l + String.fromCharCode(39) + '\n';
      list += 'duration ' + (perImage / 1000) + '\n';
    }
    list += 'file ' + String.fromCharCode(39) + locals[locals.length - 1] + String.fromCharCode(39) + '\n';
    const listPath = (FS.cacheDirectory + 'slides-' + Date.now() + '.txt').replace('file://', '');
    await FS.writeAsStringAsync('file://' + listPath, list, { encoding: FS.EncodingType.UTF8 });
    const outPath = (FS.cacheDirectory + 'slideshow-' + Date.now() + '.mp4').replace('file://', '');
    opts.onProgress?.(40);
    const args = [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listPath,
      '-vf', 'scale=' + W + ':' + H + ':force_original_aspect_ratio=decrease,pad=' + W + ':' + H + ':(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      outPath,
    ];
    await exec(args);
    opts.onProgress?.(100);
    return 'file://' + outPath;
  } catch {
    return null;
  }
}
