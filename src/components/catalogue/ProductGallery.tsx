/**
 * ProductGallery.tsx: the pictures on a product's own page (28 Dec 2026).
 *
 * One large picture (the whole cover of a book, or the product picture), then the film, the three sample pages and one
 * named button. A sample page opens the sample viewer at that page; the film plays further down. The order on the
 * screen is the order in the document. Only the sample pictures are used and no PDF is linked (Jay, 27 Oct 2026).
 */
import { BookOpen, Play } from 'lucide-react';
import type { Locale } from '../../i18n/locales';
import { productSampleAnchor, productSampleFiles, type ProductCard } from '../../i18n/content/products';
import { PRODUCT_VIDEOS, PRODUCT_VIDEO_ANCHOR, VIDEO_COPY, videoFiles } from '../../i18n/content/productVideos';
import { shopPicture } from '../../lib/shopCatalogue';
import { bookBinding, coverAlt, samplePageAlt, type SampleCopy } from './shared';

export function ProductGallery({ card, locale, sample, onOpen }: {
  card: ProductCard;
  locale: Locale;
  sample: SampleCopy;
  /** Opens the sample viewer at a page, counted from 0. */
  onOpen: (page: number) => void;
}) {
  const picture = shopPicture(card);
  const files = card.sample ? productSampleFiles(card.sample) : null;
  const film = card.video && PRODUCT_VIDEOS[card.video] ? card.video : null;
  return (
    // A long press or a right click does not offer to save the cover or a sample page (as in the viewer).
    <div className="product-gallery" onContextMenu={(event) => event.preventDefault()}>
      {picture ? (
        <div className={`product-picture product-picture-${picture.frame ? 'whole' : picture.kind}`} style={picture.frame ? { background: picture.frame.ground } : undefined}>
          <img
            src={picture.src}
            srcSet={picture.srcSet}
            sizes={picture.kind === 'cover' ? '(min-width: 1024px) 380px, (min-width: 640px) 260px, 200px' : '(min-width: 1280px) 440px, (min-width: 640px) 36vw, 75vw'}
            alt={coverAlt(sample, card.title)}
            width={picture.width}
            height={picture.height}
            fetchPriority="high"
            // These two have a longer buying box, so on a phone their picture starts below the first screen.
            loading={card.id === 'story-club' || card.category === 'phonics' ? 'lazy' : 'eager'}
            decoding="async"
            draggable={false}
            style={picture.frame?.zoom ? { transform: `scale(${picture.frame.zoom})` } : undefined}
            data-product-image={card.id}
            {...bookBinding(card.id, picture)}
          />
        </div>
      ) : null}
      <div className="product-strip">
        {film ? (
          <a className="product-thumb product-thumb-film" href={`#${PRODUCT_VIDEO_ANCHOR}`} data-watch={card.id}>
            <img src={videoFiles(film).poster} alt="" width={960} height={540} loading="lazy" decoding="async" draggable={false} />
            <span className="product-thumb-play" aria-hidden="true"><Play className="h-4 w-4" /></span>
            <span className="sr-only">{VIDEO_COPY[locale].watch}: {card.title}</span>
          </a>
        ) : null}
        {files ? (
          <div id={productSampleAnchor(card.id)} className="product-pages scroll-mt-24" data-sample={card.id}>
            {files.thumbs.map((src, i) => (
              <button key={src} type="button" className="product-thumb" aria-haspopup="dialog" onClick={() => onOpen(i)} data-sample-thumb={i + 1}>
                <img
                  src={src}
                  srcSet={files.thumbSrcSets[i]}
                  sizes="(min-width: 1024px) 88px, 64px"
                  alt={samplePageAlt(sample, card.title, i + 1)}
                  width={600}
                  height={849}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  data-sample-page={card.id}
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {files ? (
        <button type="button" className="shop-button-outline product-sample-button" aria-haspopup="dialog" aria-label={`${sample.open}: ${card.title}`} onClick={() => onOpen(0)} data-sample-link={card.id}>
          <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{sample.open}</span>
        </button>
      ) : null}
    </div>
  );
}
