/** Stable two-colour gradient from any string, for thumbnails without artwork. */
const PAIRS: [string, string][] = [['#8B3A62', '#FFB429'], ['#3A55E5', '#8B7BFF'], ['#E86A1B', '#FF8A1F'], ['#12A08A', '#33D6B5'], ['#C0334D', '#FF8A1F'], ['#5B3FD1', '#FF5468']];
export function artFor(key: string | number | undefined): [string, string] {
  const s = String(key ?? '0'); let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return PAIRS[h % PAIRS.length];
}
