import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Play } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import {
  PRODUCT_VIDEOS,
  VIDEO_COPY,
  VIDEO_LANG_LABELS,
  defaultVideoLang,
  videoFiles,
  type VideoLang,
} from '../i18n/content/productVideos';
import { recordClientEvent } from '../lib/tracker';

type ProductVideoProps = {
  slug: string;
  locale: Locale;
  id?: string;
  fallbackTitle?: string;
  /** Off where the page says "starts muted" once for several films. */
  mutedLine?: boolean;
  /** One more line in the caption, for example when the film names a day that no longer holds. */
  note?: ReactNode;
};

/**
 * A product film: muted, never autoplays, and nothing but the poster loads until the visitor presses play
 * (preload="none"). The 16:9 box is reserved before anything loads, so the page does not shift.
 * Until the first press a clean poster with one round button covers the player (`.film-start` in atlas.css), so the browser's
 * control bar never hides the picture. The prerendered page keeps `controls`, for a visitor without JavaScript.
 * The subtitle picker switches the video's text tracks; it starts on the page's language.
 */
export function ProductVideo({ slug, locale, id, fallbackTitle = '', mutedLine = true, note }: ProductVideoProps) {
  const film = PRODUCT_VIDEOS[slug];
  const [lang, setLang] = useState<VideoLang>(() => defaultVideoLang(slug, locale));
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const covered = ready && !started;

  useEffect(() => setReady(true), []);
  useEffect(() => {
    const tracks = ref.current?.textTracks;
    if (!tracks) return;
    for (const track of Array.from(tracks)) track.mode = track.language === lang ? 'showing' : 'disabled';
  }, [lang]);
  // The button is gone after the press, so the keyboard goes on from the player.
  useEffect(() => {
    if (started) ref.current?.focus({ preventScroll: true });
  }, [started]);

  if (!film) return null;
  const files = videoFiles(slug);
  const copy = VIDEO_COPY[locale];
  const pickerId = `${slug}-subtitles`;
  const title = film.title?.[locale] ?? fallbackTitle;
  const start = () => {
    setStarted(true);
    // If the browser refuses to start, its own controls are on the film by now.
    ref.current?.play().catch(() => {});
  };
  return (
    <figure id={id} className="mt-4 scroll-mt-24" data-product-video={slug}>
      <div className="film-box relative aspect-video w-full overflow-hidden rounded-xl bg-jurassic-dark">
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full"
          controls={!covered}
          muted
          playsInline
          preload="none"
          poster={files.poster}
          aria-label={title}
          aria-hidden={covered || undefined}
          tabIndex={started ? 0 : undefined}
          data-video-player={slug}
          onPlay={() => {
            setStarted(true);
            recordClientEvent({ event: 'video_play', product_id: slug });
          }}
        >
          <source src={files.src} type="video/mp4" />
          {film.langs.map((l) => (
            <track key={l} kind="subtitles" srcLang={l} label={VIDEO_LANG_LABELS[l]} src={files.track(l)} default={l === lang} />
          ))}
        </video>
        {!started && (
          <button type="button" className="film-start" aria-label={`${copy.watch}: ${title}`} onClick={start}>
            <img src={files.poster} width={960} height={540} alt="" loading="lazy" decoding="async" />
            <span className="film-disc"><Play aria-hidden="true" /></span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-sm">
        <span className="block text-base font-bold">{title}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span id={pickerId} className="sr-only">{copy.subtitles}</span>
          <span aria-hidden="true">{copy.subtitles}:</span>
          <span role="group" aria-labelledby={pickerId} className="inline-flex rounded-full border border-sb-border p-0.5">
            {film.langs.map((l) => (
              <button
                key={l}
                type="button"
                lang={l}
                aria-pressed={l === lang}
                onClick={() => setLang(l)}
                className={`min-h-11 min-w-11 rounded-full px-3 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sb-forest ${l === lang ? 'bg-sb-forest text-white' : 'text-sb-forest hover:underline hover:underline-offset-4'}`}
                data-subtitle-lang={l}
              >
                {VIDEO_LANG_LABELS[l]}
              </button>
            ))}
          </span>
        </span>
        {/* IELTS and baseline films are outside the public Jurassic Learning catalogue. */}
        {!/^(ielts-|baseline$|writing-baseline$)/.test(slug) && <a className="inline-block py-2 font-semibold underline" href={'/watch/' + slug}>
          {locale === 'vi' ? 'Xem video riêng và đọc lời thoại tiếng Anh' : 'Watch with English transcript'}
        </a>}
        {mutedLine && <span className="mt-1.5 block">{copy.muted}</span>}
        {note && <span className="mt-1.5 block">{note}</span>}
      </figcaption>
    </figure>
  );
}
