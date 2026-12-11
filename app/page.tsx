import Home from "./HomeClient";
import { ANVESHAN_EDITION } from "./anveshan/contents";
import { eventsList, FEATURED_EVENT_IDS } from "./events/eventsData";
import { teamGroups } from "./team/teamData";
import { getSiteStats } from "@/app/lib/stats";

export default function HomePage() {
  return <Home events={eventsList} featuredIds={[...FEATURED_EVENT_IDS]} stats={getSiteStats(eventsList, teamGroups, ANVESHAN_EDITION)} />;
}
