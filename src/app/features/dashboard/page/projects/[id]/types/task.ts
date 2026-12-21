
export type TaskStatus =
  | "backlog"
  | "todo"
  | "in_progress"
  | "in_review"
  | "changes_requested"
  | "done";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type Task = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: string | null;
  assigned_name: string | null;
  assigned_email: string | null;
  created_by: string;
  creator_name: string | null;
  reviewed_by: string | null;
  reviewer_name: string | null;
  due_date: string | null;
  position: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateTaskInput = {
  title: string;
  description: string;
  priority: TaskPriority;
  assignedTo: string | null;
  dueDate: string | null;
};

export type UpdateTaskInput = {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  assignedTo?: string | null;
  dueDate?: string | null;
  status?: TaskStatus;
};

export type TaskColumn = {
  id: TaskStatus;
  title: string;
};
