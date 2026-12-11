import type { Metadata } from "next";
import { Suspense } from "react";
import Crew from "./Crew";
import { teamGroups } from "./teamData";

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the people of the Maths N Tech Club, NIT Durgapur: faculty advisors, the current team and alumni.",
};

export default function TeamPage() {
  return (
    <Suspense>
      <Crew groups={teamGroups} />
    </Suspense>
  );
}
