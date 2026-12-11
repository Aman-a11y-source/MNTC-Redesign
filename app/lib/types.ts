/** Team page data shapes. */

export interface TeamMember {
  id: number;
  groupKey: string;
  name: string;
  position: string;
  avatar: string;
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  github?: string;
}

export type TeamGroupKind = "faculty" | "current" | "alumni";

export interface TeamGroup {
  key: string;
  label: string;
  /** faculty is left out of the member count; alumni batches sit under the "Alumni" tab. */
  kind: TeamGroupKind;
  members: TeamMember[];
}
