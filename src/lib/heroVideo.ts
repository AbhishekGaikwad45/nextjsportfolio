/**
 * Configurable Hero background video settings.
 * To use your own cinematic MP4 (walking -> desk -> laptop -> coding),
 * place the file at `public/static/videos/hero-workspace.mp4`
 * or set `NEXT_PUBLIC_HERO_VIDEO_URL` in `.env.local`.
 */
export const HERO_VIDEO_CONFIG = {
  src:
    process.env.NEXT_PUBLIC_HERO_VIDEO_URL?.trim() ||
    "/static/videos/hero-workspace.mp4",
  poster: "/static/images/Devoloper.jpg",
  loop: false,
} as const;
