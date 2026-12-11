"use client";

import { useState } from "react";

const RIDDLES = [
  { q: "I am an odd number. Take away one letter and I become even. What number am I?", a: "Seven (remove the “s” → “even”)" },
  { q: "What is the smallest number that is divisible by every number from 1 to 10?", a: "2520" },
  { q: "If 3 cats catch 3 mice in 3 minutes, how many cats catch 100 mice in 100 minutes?", a: "3 cats" },
  { q: "A bat and a ball cost ₹110 in total. The bat costs ₹100 more than the ball. How much is the ball?", a: "₹5" },
  { q: "What comes next: 1, 1, 2, 3, 5, 8, 13, … ?", a: "21 (Fibonacci)" },
];

/** The riddles from the original 404 page. */
export default function Riddle() {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const r = RIDDLES[i];
  return (
    <div className="panel pad max-w-xl">
      <p className="kicker">
        While you&apos;re here · Riddle {i + 1}/{RIDDLES.length}
      </p>
      <p className="card-title mt-4 normal-case!">{r.q}</p>
      <div className="mt-5 min-h-12" aria-live="polite">
        {shown ? (
          <p className="text-[var(--cyan)] font-semibold">{r.a}</p>
        ) : (
          <button type="button" className="btn btn--sm" onClick={() => setShown(true)}>
            Reveal answer
          </button>
        )}
      </div>
      <button
        type="button"
        className="cta mt-4 cursor-pointer"
        onClick={() => {
          setI((i + 1) % RIDDLES.length);
          setShown(false);
        }}
      >
        Another one <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
