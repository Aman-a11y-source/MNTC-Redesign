"use client";

import { useState } from "react";

const RIDDLES = [
  { q: "I am an odd number. Take away one letter and I become even. What number am I?", a: "Seven (remove the “s” → “even”)" },
  { q: "What is the smallest number that is divisible by every number from 1 to 10?", a: "2520" },
  { q: "If 3 cats catch 3 mice in 3 minutes, how many cats catch 100 mice in 100 minutes?", a: "3 cats" },
  { q: "A bat and a ball cost ₹110 in total. The bat costs ₹100 more than the ball. How much is the ball?", a: "₹5" },
  { q: "What comes next: 1, 1, 2, 3, 5, 8, 13, … ?", a: "21 (Fibonacci)" },
];

export default function NotFoundRiddle() {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const r = RIDDLES[i];

  return (
    <div className="glass-panel w-full max-w-2xl p-6 sm:p-8 text-left">
      <span className="eyebrow eyebrow--sm tone-purple">While you&apos;re here · Riddle {i + 1}/{RIDDLES.length}</span>
      <p className="body-copy mt-4 text-white">{r.q}</p>
      <div className="mt-5 min-h-[2.5rem]" aria-live="polite">
        {shown ? (
          <p className="text-lg sm:text-xl font-bold text-[#00FFDF] animate-fadeIn">{r.a}</p>
        ) : (
          <button type="button" onClick={() => setShown(true)} className="text-lg font-bold text-[#00FFDF] underline underline-offset-4 cursor-target">
            Reveal answer
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          setI((i + 1) % RIDDLES.length);
          setShown(false);
        }}
        className="mt-4 text-sm uppercase tracking-[0.2em] text-gray-400 hover:text-white transition-colors cursor-target"
      >
        Another one &rarr;
      </button>
    </div>
  );
}
