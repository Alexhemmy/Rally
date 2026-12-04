/** Moment helpers: one place that turns the API's moment object into what the UI needs.
 * TODO(api): confirm field names. Anything missing falls back safely, so the feed still renders.
 */
export type MomentView = {
  id: string;
  kind: 'video' | 'photo' | 'poll' | 'text';
  title: string;
  text: string;
  handle: string;
  displayName: string;
  avatarUrl?: string | null;
  verified: boolean;
  tag?: string | null;
  createdAt?: string | null;
  mediaUrl?: string | null;
  mediaUrls?: string[] | null;
  durationSec?: number | null;
  videoUrl?: string | null;
  soundId?: string | null;
  videoMuted?: boolean;
  trimStartMs?: number | null;
  trimEndMs?: number | null;
  soundTitle?: string | null;
  mediaCount: number;
  comments: number;
  likes: number;
  gifts: number;
  saved: boolean;
  translatedFrom?: string | null;
  poll?: { question: string; options: { id: string; label: string; votes: number }[]; total: number; endsAt?: string | null; voted?: string | null } | null;
};

export function normalizeMoment(m: any): MomentView {
  const fav = m?.favorite ?? {};
  const user = fav.user ?? m?.user ?? {};
  const media: any[] = Array.isArray(m?.media) ? m.media : [];
  const first = media[0];
  const poll = m?.poll
    ? {
        question: m.poll.question ?? m.title ?? '',
        options: (m.poll.options ?? []).map((o: any) => ({ id: String(o.id), label: o.label ?? o.text ?? '', votes: o.votes ?? 0 })),
        total: m.poll.total ?? (m.poll.options ?? []).reduce((n: number, o: any) => n + (o.votes ?? 0), 0),
        endsAt: m.poll.endsAt ?? null,
        voted: m.poll.votedOptionId ?? null,
      }
    : null;
  // Detect the playable video BEFORE classifying: media entries use `type`,
  // not `kind`, and moments posted from the recorder only set mediaType + mediaUrl.
  const videoUrl = m?.videoUrl ?? ((String(first?.kind ?? first?.type ?? '').toLowerCase().includes('video')) ? first?.url ?? null : null)
    ?? (String(m?.mediaType ?? '').toLowerCase() === 'video' ? m?.mediaUrl ?? first?.url ?? null : null);
  const kind: MomentView['kind'] = poll ? 'poll' : videoUrl ? 'video'
    : first || m?.imageUrl || m?.thumbnailUrl ? 'photo' : 'text';
  return {
    id: String(m?.id ?? ''),
    kind,
    title: m?.title ?? '',
    text: m?.body ?? m?.caption ?? m?.text ?? m?.title ?? '',
    handle: user.handle ?? 'rally',
    displayName: user.displayName ?? user.handle ?? 'Rally',
    avatarUrl: user.avatarUrl ?? null,
    verified: !!(fav.verificationStatus === 'VERIFIED' || fav.verified || user.verified),
    tag: m?.categoryTag ?? null,
    createdAt: m?.createdAt ?? null,
    // Thumbnail for the feed: only real images, never the video file itself.
    mediaUrl: first?.thumbnailUrl ?? m?.thumbnailUrl ?? (kind !== 'video' ? first?.url ?? m?.imageUrl ?? m?.mediaUrl ?? null : null),
    mediaUrls: (media.length > 1 ? media.map((x: any) => x?.url).filter(Boolean) : null) as string[] | null,
    durationSec: first?.durationSec ?? m?.durationSec ?? null,
    videoUrl,
    soundId: m?.sound?.id ?? m?.soundId ?? null,
    videoMuted: !!m?.videoMuted,
    trimStartMs: m?.trimStartMs ?? null,
    trimEndMs: m?.trimEndMs ?? null,
    soundTitle: m?.sound?.title ?? null,
    mediaCount: Math.max(media.length, first || m?.imageUrl ? 1 : 0),
    comments: m?.commentCount ?? m?._count?.comments ?? 0,
    likes: m?.likeCount ?? m?._count?.likes ?? 0,
    gifts: m?.giftCount ?? m?._count?.gifts ?? 0,
    saved: !!m?.saved,
    translatedFrom: m?.translatedFrom ?? null,
    poll,
  };
}

/** Map an API post (posts table) to the card view used by the home feed. */
export function normalizePost(p: any): MomentView {
  const user = p?.author ?? {};
  const media: string[] = Array.isArray(p?.mediaUrls) ? p.mediaUrls : [];
  const poll = p?.poll
    ? {
        question: p.poll.question ?? 'Poll',
        options: (p.poll.options ?? []).map((o: any, i: number) => ({
          id: String(typeof o === 'string' ? 'opt' + i : o.id ?? i),
          label: typeof o === 'string' ? o : o.label ?? o.text ?? '',
          votes: (typeof o === 'object' && o?.votes) || 0,
        })),
        total: p.poll.total ?? (p.poll.options ?? []).reduce((n: number, o: any) => n + ((typeof o === 'object' && o?.votes) || 0), 0),
        endsAt: p.poll.endsAt ?? null,
        voted: p.poll.votedOptionId ?? null,
      }
    : null;
  const kind: MomentView['kind'] = poll ? 'poll' : media[0] && /\.(mp4|mov|m4v|webm)(\?|$)/i.test(media[0]) ? 'video' : media.length ? 'photo' : 'text';
  return {
    id: String(p?.id ?? ''),
    kind,
    title: '',
    text: p?.body ?? '',
    handle: user.handle ?? 'rally',
    displayName: user.displayName ?? user.handle ?? 'Rally',
    avatarUrl: user.avatarUrl ?? null,
    verified: !!user.verified,
    tag: null,
    createdAt: p?.createdAt ?? null,
    mediaUrl: media[0] ?? null,
    durationSec: null,
    videoUrl: kind === 'video' ? media[0] : null,
    soundId: null,
    soundTitle: null,
    mediaCount: media.length,
    comments: p?.commentCount ?? 0,
    likes: p?.reactionCount ?? 0,
    gifts: 0,
    saved: !!p?.saved,
    translatedFrom: p?.translatedFrom ?? null,
    poll,
  };
}

export function timeAgo(iso?: string | null): string {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'now';
  if (s < 3600) return Math.floor(s / 60) + 'm';
  if (s < 86400) return Math.floor(s / 3600) + 'h';
  if (s < 604800) return Math.floor(s / 86400) + 'd';
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** 1204 -> 1.2K, 48200 -> 48.2K, 1.4M */
export function compact(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1e6) return (n / 1000).toFixed(n < 10000 ? 1 : n < 100000 ? 1 : 0).replace(/\.0$/, '') + 'K';
  return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
}

export function mmss(sec?: number | null) {
  if (!sec && sec !== 0) return '';
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}
