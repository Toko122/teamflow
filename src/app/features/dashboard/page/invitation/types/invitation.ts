
export type InvitationStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "expired";

export type InvitationDirection = "sent" | "received";

export type ProjectMemberRole = "owner" | "admin" | "member";

export type InvitationProject = {
  id: string;
  name: string;
};

export type SearchUser = {
  id: string;
  fullname: string;
  email: string;
  is_project_member: boolean;
  has_pending_invitation: boolean;
};

export type Invitation = {
  id: string;
  project_id: string;

  sender_id: string;
  recipient_id: string | null;

  project_name: string;

  sender_name: string;
  sender_email: string;

  recipient_name: string | null;
  recipient_email: string;

  status: InvitationStatus;
  direction: InvitationDirection;

  project_role: ProjectMemberRole | null;

  created_at: string;
  responded_at: string | null;
};
