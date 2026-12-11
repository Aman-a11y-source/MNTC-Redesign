"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="stage wrap flex flex-col justify-center pt-[var(--hud-h)]">
      <p className="kicker">System fault</p>
      <h1 className="display-l mt-6">
        We hit a <span className="holo">division by zero</span>
      </h1>
      <p className="lede mt-6 max-w-xl">Something went wrong while loading this page. Try again, or head back to Origin.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn--solid">
          Try again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn--violet">
          Go to Origin
        </a>
      </div>
    </section>
  );
}
