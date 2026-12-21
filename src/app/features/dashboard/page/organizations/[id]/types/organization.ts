
export type Organization = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Project = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  organization_id: string;
  organization_name: string;
};
