import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { accountsEnabled, ACCOUNT_PATH } from "@/lib/familyRewards/server/env";

export const metadata: Metadata = { title: "Sign in | Family Rewards", robots: { index: false, follow: false } };

// The emailed link lands here; signing in needs one more click (POST), so a
// mail scanner that opens the link cannot use up the one-time token.
export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  await connection(); // always request-time: never prerendered or shared
  if (!accountsEnabled()) notFound();
  const { t } = await searchParams;
  const token = typeof t === "string" && /^[A-Za-z0-9_-]{40,64}$/.test(t) ? t : null;
  return (
    <div className="bg-sb-cream px-4 py-16 text-sb-ink">
      <div className="mx-auto max-w-md rounded-[1.25rem] border border-sb-border bg-white p-6">
        <h1 className="text-2xl font-extrabold text-sb-forest">Open your Family Rewards account</h1>
        {token ? (
          <form method="post" action={`${ACCOUNT_PATH}/verify/confirm`} className="mt-5">
            <input type="hidden" name="t" value={token} />
            <button type="submit" className="atlas-button">
              Continue to my account
            </button>
          </form>
        ) : (
          <p className="mt-3 text-sb-slate">This link is not valid. <a className="font-bold text-sb-forest underline" href={ACCOUNT_PATH}>Request a new sign-in link</a>.</p>
        )}
      </div>
    </div>
  );
}
