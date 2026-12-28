import { expect, test } from '@playwright/test';

// Living Story Atlas (blueprint, 27 Dec 2026): the full link row starts at 1280 px, not 1536 px.
const desktopWidths = [1280, 1366, 1440, 1536, 1600, 1920];

test('desktop navigation keeps Products clear of the language switcher in English and Vietnamese', async ({ page }) => {
  for (const width of desktopWidths) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/vi/']) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const product = page.locator(`nav a[href="${route === '/' ? '/products' : '/vi/products'}"]`).first();
      const language = page.locator('nav [role="group"]').first();
      await expect(product).toBeVisible();
      await expect(language).toBeVisible();
      const positions = await page.evaluate((href) => {
        const productLink = document.querySelector<HTMLAnchorElement>(`nav a[href="${href}"]`);
        const languageGroup = document.querySelector<HTMLElement>('nav [role="group"]');
        const cta = document.querySelector<HTMLAnchorElement>('nav > div > div:last-child > a:not([data-testid])');
        if (!productLink || !languageGroup || !cta) return null;
        return {
          productRight: productLink.getBoundingClientRect().right,
          languageLeft: languageGroup.getBoundingClientRect().left,
          languageRight: languageGroup.getBoundingClientRect().right,
          ctaLeft: cta.getBoundingClientRect().left,
        };
      }, route === '/' ? '/products' : '/vi/products');
      expect(positions, `navigation geometry at ${width}px on ${route}`).not.toBeNull();
      expect(positions!.productRight, `Products overlaps language control at ${width}px on ${route}`).toBeLessThanOrEqual(positions!.languageLeft);
      expect(positions!.languageRight, `language control overlaps CTA at ${width}px on ${route}`).toBeLessThanOrEqual(positions!.ctaLeft);
    }
  }
});

test('navigation switches to a menu before the full row can become crowded, with one Products link kept in the header', async ({ page }) => {
  for (const width of [768, 1024, 1279]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('nav button[aria-controls="root-mobile-nav"]'), `${width}px uses the compact menu`).toBeVisible();
    await expect(page.locator('nav > div a[href="/products"]:not([data-testid="header-products-link"])'), `${width}px does not render the crowded desktop row`).toBeHidden();
    await expect(page.getByTestId('header-products-link'), `${width}px keeps the standalone Products link (PR #283)`).toBeVisible();
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.getByTestId('header-products-link'), 'the standalone Products link hands over to the full row from 1280 px').toBeHidden();
});

// 4 Nov 2026 (owner: "click, click, sales"): Products is one tap away on every page at every width, on phones too.
const phoneWidths = [320, 360, 375, 390, 414, 430];
// 640 to 767px: the language switch and the button join the row there, and covered the wordmark (access review, 28 Dec 2026).
const allWidths = [...phoneWidths, 640, 665, 700, 767, 768, 1024, 1279, 1280, 1440, 1536];

// From 768px the English link carries its full label, "Books & Prices" (src/i18n/content/overhaul.ts); phones keep the short one.
for (const [locale, route, label, wideLabel, href] of [
  ['English', '/', 'Products', 'Books & Prices', '/products'],
  ['Vietnamese', '/vi/', 'Sản phẩm', 'Sách & Bảng giá', '/vi/products'],
] as const) {
  test(`header shows a Products link in ${locale} at phone, tablet and laptop widths without overflow`, async ({ page }) => {
    for (const width of allWidths) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(route);
      const rowLink = width >= 1280;
      const link = rowLink
        ? page.locator(`nav a[href="${href}"]`).first()
        : page.getByTestId('header-products-link');
      await expect(link, `${locale} Products link visible at ${width}px`).toBeVisible();
      await expect(link).toContainText(width >= 768 ? wideLabel : label);
      const geometry = await page.evaluate(() => {
        const nav = document.querySelector('nav')!;
        const rects = [...nav.querySelectorAll<HTMLElement>('nav > div > div:last-child > *, nav > div > div:first-child > a')]
          .filter((el) => el.getBoundingClientRect().width > 0)
          .map((el) => el.getBoundingClientRect());
        const products = document.querySelector<HTMLElement>('[data-testid="header-products-link"]');
        return {
          scrollWidth: document.documentElement.scrollWidth,
          navHeight: nav.getBoundingClientRect().height,
          rects: rects.map((r) => ({ left: r.left, right: r.right })),
          productsHeight: products ? products.getBoundingClientRect().height : 0,
          productsWidth: products ? products.getBoundingClientRect().width : 0,
        };
      });
      expect(geometry.scrollWidth, `no horizontal overflow at ${width}px`).toBeLessThanOrEqual(width);
      expect(geometry.navHeight, `header stays one 72px row at ${width}px`).toBeLessThanOrEqual(74);
      if (!rowLink) {
        expect(geometry.productsHeight, `Products touch target height at ${width}px`).toBeGreaterThanOrEqual(44);
        expect(geometry.productsWidth, `Products touch target width at ${width}px`).toBeGreaterThanOrEqual(44);
      }
      const ordered = [...geometry.rects].sort((a, b) => a.left - b.left);
      for (let i = 1; i < ordered.length; i++) {
        expect(ordered[i].left, `header items do not overlap at ${width}px (item ${i})`).toBeGreaterThanOrEqual(ordered[i - 1].right - 0.5);
      }
      expect(Math.max(...ordered.map((r) => r.right)), `header content stays inside the viewport at ${width}px`).toBeLessThanOrEqual(width);
    }
  });

  test(`Products link in the header leads to the products page in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    await page.getByTestId('header-products-link').click();
    await expect(page).toHaveURL(new RegExp(`${href}(\\?.*)?$`));
  });

  test(`phone home page shows product entry points above the fold in ${locale}`, async ({ page }) => {
    for (const width of [375, 390]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(route);
      const top = page.locator('[data-home-top-products]');
      await expect(top, `${locale} product row visible at ${width}px`).toBeVisible();
      await expect(top.locator('[data-home-top-tile]')).toHaveCount(4);
      const all = page.locator('[data-home-top-all-products]');
      await expect(all).toBeVisible();
      const box = (await all.boundingBox())!;
      const lastTile = (await top.locator('[data-home-top-tile]').last().boundingBox())!;
      // The cookie banner covers roughly the bottom 40% of a phone: the row must end above it.
      expect(box.y + box.height, `See all products above the fold at ${width}px`).toBeLessThan(480);
      expect(lastTile.y + lastTile.height, `tiles above the fold at ${width}px`).toBeLessThan(480);
      expect(box.height, `See all products touch target at ${width}px`).toBeGreaterThanOrEqual(44);
      expect(lastTile.height, `tile touch target at ${width}px`).toBeGreaterThanOrEqual(44);
    }
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(route);
    await expect(page.locator('[data-home-top-products]'), 'the phone-only row is hidden from 768px').toBeHidden();
  });
}

// Access review, 28 Dec 2026: the frame of the page with the keyboard only and in small windows.
for (const [route, menuName, closeName] of [
  ['/', 'Site navigation', 'Close navigation menu'],
  ['/vi/', 'Menu điều hướng', 'Đóng menu điều hướng'],
] as const) {
  test(`the open menu on ${route} has its name and its own Close button, and gives the focus back`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(route);
    const opener = page.locator('nav button[aria-controls="root-mobile-nav"]');
    await opener.click();
    const close = page.getByRole('dialog', { name: menuName }).getByRole('button', { name: closeName });
    await expect(close, 'the first thing in the menu').toBeFocused();
    await expect(close).toBeInViewport({ ratio: 1 });
    await close.click();
    await expect(page.locator('#root-mobile-nav')).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
}

test('the price list in the header stays open on its own links and closes when the Tab key leaves it', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.goto('/');
  const button = page.getByTestId('header-pricing-button');
  const links = page.locator('[data-pricing-menu] a');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(links.first()).toBeVisible();
  const count = await links.count();
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab');
    await expect(links.nth(i)).toBeFocused();
  }
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('the assistant keeps its Close button inside a low window, and its round button closes it again', async ({ page }) => {
  for (const [width, height] of [[1366, 650], [800, 450]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.mouse.wheel(0, 700); // the round button comes after the first screenful
    await page.getByRole('button', { name: 'Open the Jurassic Learning assistant' }).click();
    const close = page.getByRole('button', { name: 'Close the Jurassic Learning assistant' });
    await expect(close, `Close in sight at ${width} x ${height}`).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('log')).toHaveCount(1);
    await page.getByRole('button', { name: 'Close the assistant' }).click();
    await expect(page.locator('#je-botui-panel')).toHaveCount(0);
  }
});

test('the whole Vietnamese button of the phone price bar stands inside a 320 px window', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/vi/');
  const button = (await page.locator('[data-mobile-price-bar] a').last().boundingBox())!;
  const bar = (await page.locator('[data-mobile-price-bar]').boundingBox())!;
  expect(button.y + button.height, 'nothing of the button is cut off').toBeLessThanOrEqual(bar.y + bar.height);
});

test('a refused send on the contact page leads to the first wrong box', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/get-started');
  await page.locator('form button[type="submit"]').click();
  await expect(page.locator('#fullName')).toBeFocused();
  await expect(page.locator('#fullName')).toBeInViewport({ ratio: 1 });
});
