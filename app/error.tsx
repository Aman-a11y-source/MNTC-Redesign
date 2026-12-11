"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="page-shell flex items-center">
      <div className="container-site section-y flex flex-col items-center text-center gap-6">
        <span className="eyebrow tone-purple">Something broke</span>
        <h1 className="section-title">We hit a division by zero</h1>
        <p className="body-copy text-gray-400 max-w-xl">An unexpected error occurred while loading this page. Please try again.</p>
        <div className="flex flex-wrap gap-4 justify-center">
          <button type="button" onClick={reset} className="btn-neon btn-neon--solid tone-cyan cursor-target">Try again</button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn-neon tone-purple cursor-target">Go home</a>
        </div>
      </div>
    </div>
  );
}
