import { jsx as baseJsx, jsxs as baseJsxs, Fragment } from 'react/jsx-runtime';
import { money } from './props';

export { Fragment };
export type { JSX } from 'react/jsx-runtime';
export const jsx: typeof baseJsx = (type, props, key) => baseJsx(type, money(type, props as never), key);
export const jsxs: typeof baseJsxs = (type, props, key) => {
  const next = money(type, props as never) as { children?: unknown };
  // Joined text can leave a single child; keep it an array so React reads it the same way.
  return baseJsxs(type, next, key);
};
