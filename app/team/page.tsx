import TeamPage from "./TeamClient";
import { teamGroups } from "./teamData";

export default function Team() {
  return <TeamPage groups={teamGroups} />;
}
