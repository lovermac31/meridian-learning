/**
 * RelatedProducts.tsx: "You may also need" on a product's own page (28 Dec 2026).
 *
 * Three real products with their covers, chosen by age and level in relatedProducts(). The product's name is the one
 * link and covers the card. The price line names its product, so its dollars are the ones PayPal charges.
 */
import type { Locale } from '../../i18n/locales';
import { getLocalizedHref } from '../../i18n/localizedHref';
import { glue } from '../../i18n/glue';
import type { Product } from '../../i18n/content/products';
import { productPath } from '../../i18n/content/productSeo';
import { shopFacts, shopPicture, unitParts } from '../../lib/shopCatalogue';
import { shownPrice } from '../../lib/shownPrice';
import { bookBinding, productHref } from './shared';
import { SHOP_COPY, ageLine, levelLine } from './shopCopy';

export function RelatedProducts({ products, locale, heading }: { products: Product[]; locale: Locale; heading: string }) {
  if (!products.length) return null;
  return (
    <section className="product-related" aria-labelledby="product-related-h">
      <h2 id="product-related-h">{heading}</h2>
      <ul>
        {products.map((product) => {
          const facts = shopFacts(product.id);
          const picture = shopPicture(product);
          const { basis, format } = unitParts(product[locale].unit);
          const about = [ageLine(facts, locale), levelLine(facts, locale), format, SHOP_COPY[locale].status[facts.status]].filter(Boolean).join(' · ');
          const path = productPath(product.id);
          // Phonics and practice tests keep their utm_source=products tag, as before.
          const tagged = product.category === 'phonics' || product.category === 'practice-tests';
          return (
            <li key={product.id} data-related={product.id}>
              {picture ? (
                <span className={`product-related-picture product-related-${picture.frame?.cut === 'nothing' ? 'whole' : picture.kind}`} style={picture.frame ? { background: picture.frame.ground } : undefined}>
                  <img src={picture.src} srcSet={picture.srcSet} sizes={picture.kind === 'cover' ? '96px' : '130px'} alt="" width={picture.width} height={picture.height} style={picture.frame?.zoom ? { transform: `scale(${picture.frame.zoom})` } : undefined} loading="lazy" decoding="async" draggable={false} {...bookBinding(product.id, picture)} />
                </span>
              ) : null}
              <div className="product-related-text">
                <h3><a href={tagged ? productHref(path, locale) : getLocalizedHref(path, locale)}>{glue(product[locale].title)}</a></h3>
                {about ? <p>{about}</p> : null}
                <p className="product-related-price">
                  <span data-money-for={product.id}>{shownPrice(product.price, locale)}</span>
                  {basis ? <span className="product-related-unit"> {basis}</span> : null}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
