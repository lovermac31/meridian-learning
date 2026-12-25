import { jsxDEV as base, Fragment } from 'react/jsx-dev-runtime';
import { money } from './props';

export { Fragment };
export const jsxDEV: typeof base = (type, props, ...rest) => base(type, money(type, props as never), ...rest);
