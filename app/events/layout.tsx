import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Events", template: "%s | MNTC" },
  description: "Aarohan flagship events, workshops, finance simulations, hackathons and fun events by MNTC, NIT Durgapur.",
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
