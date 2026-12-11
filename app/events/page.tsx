import Events from "./EventsClient";
import { eventsList } from "./eventsData";

export default function EventsPage() {
  return <Events events={eventsList} />;
}
