
export type ProjectRole = "owner" | "admin" | "member";

export type ProjectDetails = {
  id: string;
  name: string;
  description: string | null;

  created_at: string;

  start_date: string | null;
  end_date: string | null;

  organization_id: string;
  organization_name: string;

  owner_id: string;
  owner_name: string;
  owner_email: string;
};

export type ProjectTeamMember = {
  id: string;
  name: string;
  email: string;
  role: ProjectRole;
  joined_at: string;
};

export type ProjectPermissions = {
  role: ProjectRole;
  canManageTasks: boolean;
  canManageProject: boolean;
};

export type ProjectDetailsResponse = {
  project: ProjectDetails;
  members: ProjectTeamMember[];
  permissions: ProjectPermissions;
};
