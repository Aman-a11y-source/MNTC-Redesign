import type { EventItem } from "@/app/lib/events";

// All events. Posters go in public/events/. Each event gets a page at /events/<id>.

/** Events featured on the homepage, in order. */
export const FEATURED_EVENT_IDS = [
  "design-and-ui-ux-workshop",
  "call-out-sherlock",
  "terrorist-takedown-2-0",
  "stock-market-workshop",
] as const;

export const eventsList: EventItem[] = [
  // WORKSHOPS
  {
    id: "design-and-ui-ux-workshop",
    category: "WORKSHOPS",
    title: "Design and UI UX Workshop",
    date: "2024-01-20",
    description: "Ever wondered how to create digital media and UI/UX from scratch using modern design tools?\nWant to broaden your horizons by communicating through visual concepts and interactive interfaces? Join our hands-on workshop to master graphic design and UI/UX principles!\n\nOn completion of the workshop, you will be well acquainted with the basics and practical implementation of visual design, color theory, typography, and interactive prototype creation.",
    image: "/events/DESIGN-UIUX-WORKSHOP.jpeg",
  },
  {
    id: "stock-market-workshop",
    category: "WORKSHOPS",
    title: "Stock Market Workshop",
    date: "2023-01-29",
    description: "Do you ever imagine yourself as a star investor ruling the markets of the Stock Exchange and reaping sumptuous rewards? Isn't it worth it to take a chance to be the one, to be the billionaires?\n\nLearning to live on less than you have, so you can have money back and money to invest. Let's master this trick to prevent us fall short of a few thousands to keep our month from cruising. Thus, Maths N Tech Club (MNTC) brings forth the Stock Market Workshop keeping in mind its high scale utility amongst the youngster. Gear up to nourish the preliminary roots of your investment journey and discover the basics of Stock Market and Trading.",
    image: "/events/STOCK MARKET.png",
  },

  // HACKATHON
  {
    id: "ideathon",
    category: "HACKATHON",
    title: "Ideathon",
    date: "2024-03-14",
    description: "Are you brimming with ideas to address the common real world problems and revolutionize the field of solutions?!\n\nIDEATION is an offline team-based event where participants in a team come together to present solutions to various real-life problems. Pitch your ideas before an esteemed panel of judges, build rapid prototypes, and compete for top honors!",
    image: "/events/IDEATHON-2.0.png",
  },

  // FINANCE EVENTS
  {
    id: "mergers-alliance-4-0",
    category: "FINANCE EVENTS",
    title: "Mergers Alliance 4.0",
    date: "2025-12-01",
    dateLabel: "Dec 2025",
    description: "Feeling stuck in the loop of lectures, notes, and repeat?\nCraving a break from the predictable rhythm of college life?\n\nMergers Alliance is back with its 4.0 edition, an electrifying platform where business strategy meets real-world action. Dive deep into engaging case studies, navigate fast-paced decision-making scenarios, and explore innovative solutions to challenges that go far beyond textbooks.\n\nAnd that’s not all! Battle it out for exciting prizes while honing your skills, expanding your perspective, and building the mindset of a true business leader. So, what are you waiting for? Step out of the ordinary and join the journey with Mergers Alliance 4.0, proudly presented by Maths N Tech Club.",
    image: "/events/MERGERS-4.jpeg",
  },
  {
    id: "stock-bit",
    category: "FINANCE EVENTS",
    title: "Stock Bit",
    date: "2023-01-30",
    description: "Embrace yourselves as we present to you, StockBit — A five day Stock Market simulation!\n\nInvest fake money, analyze live market trends, and see if you're able to predict the movement of stocks under volatile market conditions. The participant with the highest portfolio return claims the grand prize!",
    image: "/events/STOCK BIT.png",
  },
  {
    id: "mergers-alliance-2-0",
    category: "FINANCE EVENTS",
    title: "Mergers Alliance 2.0",
    date: "2023-12-23",
    description: "Get ready to embark on a journey of innovation, inspiration, and interaction! We at Maths N Tech Club are thrilled to be back with our latest event MERGERS ALLIANCE 2.0 where you not only get a chance to showcase your entrepreneurial spirit but also negotiate deals and pitch M&A strategies.",
    image: "/events/MERGERS.png",
  },

  // FUN EVENTS
  {
    id: "campusudo",
    category: "FUN EVENTS",
    title: "Campusudo",
    date: "2022-10-16",
    description: "Maths N Tech Club is soon bringing to you all, the first ever version of 'Campusudo', an offline intrepid hunting game!\n\nThis event will have your brains engaged in mind boggling assumptions, campus exploration, riddle solving, and leave you craving for more.",
    image: "/events/CAMPUSUDO.png",
  },
  {
    id: "brain-darts",
    category: "FUN EVENTS",
    title: "Brain Darts",
    date: "2024-02-25",
    description: "Just like a vector, the magnitude is not the only thing that matters in Brain Darts. As you witness your scores run riot, just by a correct sense of direction!!!\n\nMiss and see yourself fall behind on the leaderboard. Hit and you’ll see yourself reach the pinnacle!!! And, as you decide amongst yourselves who has the better aim, Team Aavishkar presents before you BRAIN DARTS! Can you aim for the eye… Arjuna?",
    image: "/events/BRAINDARTS.png",
  },

  // AAROHAN EVENTS
  {
    id: "budget-battle",
    category: "AAROHAN EVENTS",
    title: "Budget Battle",
    date: "2025-10-19",
    description: "Money isn’t just numbers — it’s power, strategy, and survival. Team Aavishkar presents Budget Battle, the ultimate test of wit and decision-making.\n\nEvery choice you make — spend, save, invest — shapes your path. One smart move can skyrocket you to victory, one misstep can pull you down. Only those who plan wisely, adapt quickly, and think ahead will rise to the top.\n\nStep in — dare to take control, outsmart every challenge, and prove you have what it takes to conquer Budget Battle. The game is waiting… are you ready to dominate?",
    image: "/events/BUDGET-BATTLE.jpeg",
  },
  {
    id: "call-out-sherlock",
    category: "AAROHAN EVENTS",
    title: "Call Out Sherlock",
    date: "2024-04-08",
    description: "Will you be excited to hear that we are back again with an enthralling opportunity to unleash the hidden detective inside of you?\n\nWell, this Aarohan we have arranged for a wholesome breath-taking experience where you can employ your investigating skills gathered by binge-watching Sherlock and other detective series. Examine the given clues and evidence, reveal the identity of the culprit convincingly, and claim exciting prizes!",
    image: "/events/COS.jpeg",
  },
  {
    id: "terrorist-takedown-2-0",
    category: "AAROHAN EVENTS",
    title: "Terrorist Takedown 2.0",
    date: "2024-04-09",
    description: "Do you pose a keen desire to explore the unknown? We feel you, Master Snow. The Night's Watch is definitely not your place.\n\nThis Aarohan, MNTC organized the annual edition of the prolific treasure hunt, TERRORIST TAKEDOWN! As one reached out to the east of Essos and to the west of Westeros, each careful step unraveled a series of mysteries and tactical challenges.",
    image: "/events/TT.jpeg",
  },
  {
    id: "matrix",
    category: "AAROHAN EVENTS",
    title: "Matrix",
    date: "2024-04-08",
    description: "This Aarohan relive those adrenaline packed days of family game nights, those same tears of defeat, the roars of success and the incessant praying for the dice to roll in your favour!\n\nTeam Aavishkar brings to you the chance of travelling down memory lane, with a twist of numbers and logic: MATRIX!",
    image: "/events/MATRIX.jpeg",
  },
  {
    id: "kryptic",
    category: "AAROHAN EVENTS",
    title: "Kryptic",
    date: "2024-04-10",
    description: "Is adrenaline rush what you crave for whilst cracking codes? Fascinated by outlandish and bizarre cyphers, eh?\n\nThis Aarohan, Team Aavishkar brings to you KRYPTIC, to put your crypto-hungry soul to rest. Delve deeper into this enigmatic World of Cryptology, sail through the labyrinthine trail of codes and decipher them to climb up to the pinnacle!",
    image: "/events/KRYPTIC.png",
  },
  {
    id: "darwinia",
    category: "AAROHAN EVENTS",
    title: "Darwinia",
    date: "2024-04-09",
    description: "Have you ever thought of playing football online rather than going to the field?\n\nThis Aarohan, Team Aavishkar brings to you DARWINIA, a football match for all the soccer enthusiasts out there, with numerous twists, turns, and strategic gameplays.",
    image: "/events/DARWINIA.png",
  },
  {
    id: "house-of-cups",
    category: "AAROHAN EVENTS",
    title: "House of Cups",
    date: "2024-04-08",
    description: "Team Aavishkar is bringing to you an astonishing game of thrill and delight through HOUSE OF CUPS.\n\nForm your houses, strategize your defense, build stack structures, and protect them from demolition!",
    image: "/events/HOUSE-OF-CUPS.png",
  },
  {
    id: "portfolio-venture",
    category: "AAROHAN EVENTS",
    title: "Portfolio Venture",
    date: "2024-04-10",
    description: "Are you ready to test your financial acumen and strategic thinking?\n\nWelcome to Portfolio Venture, an exciting game hosted by Maths N Tech Club that puts your investment skills to the ultimate test! Build high-yield asset portfolios, mitigate risks, and outsmart competitor funds.",
    image: "/events/PORTFOLIO.png",
  },
  {
    id: "clash-of-titans",
    category: "AAROHAN EVENTS",
    title: "Clash of Titans",
    date: "2024-04-10",
    description: "Do you remember how much fun it was to watch those game shows with your family back in the day? Those enjoyable, heartwarming, and humorous games.\n\nClash of Titans brings top teams head-to-head in a multi-stage quiz and interactive challenge show!",
    image: "/events/COT.png",
  }
];


export const getEvent = (id: string) => eventsList.find((e) => e.id === id);
