"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="hero wrap">
      <p className="kicker">Something broke</p>
      <h1 className="display-xl">
        We hit a <span className="holo">division by zero</span>
      </h1>
      <p className="lede">An unexpected error occurred while loading this page. Please try again.</p>
      <div className="hero-actions">
        <button type="button" onClick={reset} className="btn btn--solid">
          Try again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn--violet">
          Go home
        </a>
      </div>
    </section>
  );
}
