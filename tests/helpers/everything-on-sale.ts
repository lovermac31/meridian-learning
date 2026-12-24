import { PAUSED_PRODUCTS } from '../../api/sample-pack';
import { PAUSED_PRODUCT_IDS } from '../../src/config/pausedProducts';
import { PRODUCTS } from '../../src/i18n/content/products';

/**
 * Most file products are paused (src/config/pausedProducts.ts). Tests of what a product on sale looks like, or how its order is
 * taken, put them back on sale here, in this test process only. The paused state itself is tested in tests/paused-products.test.ts.
 * Returns a function that pauses them again.
 */
export function sellEverything(): () => void {
  PAUSED_PRODUCTS.clear();
  for (const product of PRODUCTS) delete product.paused;
  return () => {
    for (const id of PAUSED_PRODUCT_IDS) PAUSED_PRODUCTS.add(id);
    for (const product of PRODUCTS) if (PAUSED_PRODUCT_IDS.includes(product.id)) product.paused = true;
  };
}
