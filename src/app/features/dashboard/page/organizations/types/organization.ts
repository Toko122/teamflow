
export type OrganizationRole = "owner" | "admin" | "member";

export type Organization = {
  id: string;
  name: string;
  description: string | null;
  role: OrganizationRole;
  created_at: string;
};

export type CreateOrganizationData = {
  name: string;
  description: string;
};
