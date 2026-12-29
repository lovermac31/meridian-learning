// Shared Jurassic Learning™ visual-theme factory.
//
// /student-academy and /interactive-demo each carry their own inline copy
// of these CSS variables (see `sa-theme` and `id-theme` style blocks in
// their respective page.tsx files). Sprint 2 extracts the canonical
// definitions here so /evidence and
// /school-framework can share the same token system without copy-paste
// drift.
//
// Usage:
//
//   import { jeThemeCss } from "@/lib/jeTheme";
//   const themeCss = jeThemeCss("dre-theme");
//   ...
//   <style dangerouslySetInnerHTML={{ __html: themeCss }} />
//   <div className="dre-theme bg-background">...</div>
//
// The CSS rules are scoped to a class so a page-scoped theme cannot leak
// to other routes that mount under the same root layout.

export function jeThemeCss(scopeClass: string): string {
  return `
  .${scopeClass} {
    --background:           #FAF5E9;
    --foreground:           #14243A;
    --primary:              #1E4D3B;
    --primary-foreground:   #FAF5E9;
    --secondary:            #1E4D3B;
    --secondary-foreground: #FAF5E9;
    --accent:               #A54508;
    --accent-foreground:    #FFFDF8;
    --card:                 #FFFDF8;
    --card-foreground:      #14243A;
    --muted:                #F5EFE0;
    --muted-foreground:     #465266;
    --border:               #E3D6B8;
    --input:                #E3D6B8;
    --ring:                 #A54508;
    font-family: Aptos, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  }
  .${scopeClass} [data-slot="button"] { border-radius: 9999px; }
  .${scopeClass} [data-slot="badge"]  { border-radius: 9999px; }
  .${scopeClass} [data-slot="card"] {
    border-radius: 1rem;
    box-shadow: inset 0 0 0 1px #E3D6B8 !important;
  }
  .${scopeClass} h1, .${scopeClass} h2, .${scopeClass} h3 {
    letter-spacing: -0.01em;
  }
`;
}

// Reusable CTA recipe class strings — mirrors the JE_CTA_* constants used
// inside /student-academy and /interactive-demo so all pages share the
// same conversion-button visual language.
export const JE_CTA_PRIMARY_DARK =
  "atlas-button";

export const JE_CTA_GLASS_DARK =
  "atlas-button-outline";

export const JE_CTA_PRIMARY_LIGHT =
  "atlas-button";

export const JE_CTA_OUTLINE_LIGHT =
  "atlas-button-outline";

export const JE_EYEBROW_LIGHT =
  "atlas-eyebrow mb-3 min-h-0 items-baseline justify-start gap-[0.6rem] rounded-none border-0 bg-transparent px-0 py-0 text-sm font-bold text-sb-amber-deep [&>svg]:hidden";

export const JE_EYEBROW_DARK =
  "atlas-eyebrow mb-4 min-h-0 items-baseline justify-start gap-[0.6rem] rounded-none border-0 bg-transparent px-0 py-0 text-sm font-bold text-[#ead7a8] [&>svg]:hidden";
