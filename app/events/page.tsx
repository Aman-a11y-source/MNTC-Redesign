import { Suspense } from "react";
import GalaxyPage from "./Galaxy";
import { eventsList } from "./eventsData";

export default function EventsPage() {
  // useSearchParams needs a Suspense boundary for the static build.
  return (
    <Suspense>
      <GalaxyPage events={eventsList} />
    </Suspense>
  );
}
