/** Posts and Moments are different content types.
 *  Posts   = text, photo, link, audio, poll. Created in New post. Shown in the Home Feed. Never in Moments.
 *  Moments = short videos. Created in Record / Compose Moment. Shown in the Moments tab. Never in the Home Feed.
 * One place for the endpoints so the backend contract is easy to change.
 * TODO(api): the /api/posts family is assumed (the current backend stores both under /api/moments). Contract:
 *   POST /api/posts {title, description, categoryTag, postType, mediaUrl, mediaType, linkUrl, pollOptions, audience, replyAudience} -> { post:{id} }
 *   GET  /api/feed/posts/{for-you|following|explore} -> { posts: [...] } (same item shape as moments, never includes videos)
 *   GET  /api/posts/:id, POST|DELETE /api/posts/:id/like, GET|POST /api/posts/:id/comments, POST /api/posts/:id/not-interested
 */
export const POSTS = {
  create: '/api/posts',
  feed: (t: 'foryou' | 'following' | 'rising') => `/api/feed/posts/${t === 'foryou' ? 'for-you' : t === 'following' ? 'following' : 'explore'}`,
  one: (id: string) => `/api/posts/${id}`,
  like: (id: string) => `/api/posts/${id}/like`,
  comments: (id: string) => `/api/posts/${id}/comments`,
  hide: (id: string) => `/api/posts/${id}/not-interested`,
};
export const MOMENTS = { create: '/api/moments', feed: (t: 'following' | 'rising') => (t === 'following' ? '/api/feed/following' : '/api/feed/explore') };
/** Defensive filter: a post feed must never show videos, and the Moments feed must only show videos. */
export const isMomentLike = (m: any) => m?.kind === 'video' || !!m?.videoUrl;
