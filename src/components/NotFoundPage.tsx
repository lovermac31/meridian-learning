import { AtlasImage } from './AtlasImage';

type NotFoundPageProps = {
  onBack: () => void;
  onGetStarted: () => void;
};

const OUTLINE = 'inline-flex min-h-12 items-center rounded-full border-2 border-white/55 px-6 font-bold text-white transition-colors hover:border-white hover:bg-sb-card hover:text-sb-forest';

/** Shown when a link inside the app leads nowhere. A wrong address typed by a visitor gets public/404.html, which looks the same. */
export function NotFoundPage({ onBack, onGetStarted }: NotFoundPageProps) {
  return (
    <main className="atlas-forest px-4 pb-20 pt-32 text-white sm:px-6 lg:pt-40">
      <section className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="atlas-eyebrow">Page not found</p>
          <h1 className="mt-4 text-balance text-4xl font-semibold leading-tight sm:text-5xl">We could not find that page.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">The link may be out of date, or the page may not be public. These pages will get you back on track.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={onBack} className="atlas-button">Home</button>
            <a href="/products" className={OUTLINE}>Products &amp; prices</a>
            <button type="button" onClick={onGetStarted} className={OUTLINE}>Contact</button>
          </div>
          <p className="mt-6 text-base" lang="vi">Không tìm thấy trang này. <a href="/vi" className="inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4">Về trang chủ tiếng Việt</a></p>
        </div>
        <figure className="relative">
          <AtlasImage slug="rex-expedition" plate sizes="(min-width: 1024px) 590px, calc(100vw - 50px)" />
          <figcaption className="absolute bottom-5 left-5 rounded-full bg-sb-card/95 px-3 py-1 text-xs font-bold text-sb-forest">Illustration</figcaption>
        </figure>
      </section>
    </main>
  );
}
