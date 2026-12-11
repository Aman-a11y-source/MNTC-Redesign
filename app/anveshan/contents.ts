/**
 * Anveshan magazine details. For a new edition: replace the PDF in public/anveshan/,
 * run `npm run anveshan:pages`, then update the values below.
 */
export const ANVESHAN_EDITION = 10;
export const ANVESHAN_PDF = "/anveshan/Anveshan_2025.pdf";
export const ANVESHAN_PAGES = "/anveshan/pages";
/** Image beside the title on /anveshan. */
export const ANVESHAN_HERO = "/anveshan/Group 1.png";

/** Contents menu of the flipbook (page numbers are PDF pages). */
export const TOC = [
    { title: "Cover", page: 1 },
    { title: "Preface", page: 3 },
    { title: "About Us", page: 4 },
    { title: "From the Faculty Advisors", page: 5 },
    { title: "Contents", page: 8 },
    { title: "Why Ethics Matter in the Age of AI", page: 9 },
    { title: "Unpredictable Abilities of Large AI Models", page: 12 },
    { title: "Prolog: The Future of Programming", page: 15 },
    { title: "How AI Is Threatening to Take Our Jobs", page: 16 },
    { title: "What Is Natural Language Processing?", page: 18 },
    { title: "The Model Behind GPT-3", page: 21 },
    { title: "Artificial Intelligence vs Artificial Consciousness", page: 22 },
    { title: "Tesla and the Future of Automotives", page: 25 },
    { title: "The Model Behind DALL-E 2", page: 29 },
    { title: "AI in Medical Science", page: 30 },
    { title: "AI in Transportation & Logistics", page: 33 },
    { title: "Is AI Ready for Consciousness?", page: 36 },
    { title: "Puzzles", page: 39 },
    { title: "Solutions", page: 46 },
    { title: "Meet the Team", page: 50 },
    { title: "Vote of Thanks", page: 51 },
  ];

/** Featured article cards above the flipbook. */
export const TEASERS = [
    { page: 9, kicker: "Ethics", title: "Why Ethics Matter in the Age of AI", text: "The potential consequences of AI, and why ethical guidelines can't wait." },
    { page: 25, kicker: "Industry", title: "Tesla and the Future of Automotives", text: "Autopilot, batteries and what electric cars mean for the road ahead." },
    { page: 39, kicker: "Play", title: "Puzzles", text: "Mathematical, logical and trivia puzzles on machine learning. Solutions included." },
  ];
