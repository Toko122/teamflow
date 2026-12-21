
export type UserRole = "owner" | "admin" | "member";

export interface OverviewStats {
  totalOrganizations: number;
  ownedOrganizations: number;
  memberOrganizations: number;
  totalProjects: number;
  ownedProjects: number;
  participatingProjects: number;
}

export interface OverviewOrganization {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
  user_role: UserRole;
  members_count: number | string;
}

export interface OverviewProject {
  id: string;
  name: string;
  description: string | null;
  organization_id: string;
  owner_id: string;
  created_at: string;
  organization_name: string;
  user_role: UserRole;
}

export interface OverviewData {
  success: boolean;
  stats: OverviewStats;
  organizations: OverviewOrganization[];
  projects: OverviewProject[];
  ownedProjects: OverviewProject[];
  participatingProjects: OverviewProject[];
  recentProjects: OverviewProject[];
}
