import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Team",
  description: "Meet the faculty advisors, members and alumni of Maths N Tech Club, NIT Durgapur.",
};

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
