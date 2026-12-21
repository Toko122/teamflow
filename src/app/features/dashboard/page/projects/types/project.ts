
export type Project = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  organization_id: string;
  organization_name: string;
  owner_id: string;

  can_manage_members: boolean;
  is_owner: boolean;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
};

export type OrganizationOption = {
  id: string;
  name: string;
};

export type ProjectView = "grid" | "list";

export type CreateProjectData = {
  name: string;
  description: string;
  memberIds: string[];
  organizationId: string;

  startDate: string | null;
  endDate: string | null;
};