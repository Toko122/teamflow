
export type TaskStatus =
  | "backlog"
  | "todo"
  | "in_progress"
  | "in_review"
  | "changes_requested"
  | "done";

export type TaskPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent";

export type MyTask = {
  id: string;
  project_id: string;

  project_name: string;
  project_description: string | null;
  organization_id: string;
  organization_name: string | null;

  title: string;
  description: string | null;

  status: TaskStatus;
  priority: TaskPriority;

  assigned_to: string | null;

  created_by: string;
  creator_name: string | null;

  reviewed_by: string | null;
  reviewer_name: string | null;

  // Latest review information
  review_decision: "approved" | "changes_requested" | null;
  review_comment: string | null;
  review_created_at: string | null;
  review_reviewer_id: string | null;
  review_reviewer_name: string | null;

  due_date: string | null;
  position: number;

  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectTaskGroup = {
  projectId: string;
  projectName: string;
  organizationName: string | null;
  tasks: MyTask[];
};
