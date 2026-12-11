import type { Metadata } from "next";
import { Suspense } from "react";
import GalaxyPage from "./Galaxy";
import { eventsList } from "./eventsData";

export const metadata: Metadata = {
  title: "Events",
  description: "Events Calendar of the Maths N Tech Club, NIT Durgapur: Aarohan flagship events, workshops, financial events, hackathons and fun events.",
};

export default function EventsPage() {
  // useSearchParams needs a Suspense boundary for the static build.
  return (
    <Suspense>
      <GalaxyPage events={eventsList} />
    </Suspense>
  );
}
