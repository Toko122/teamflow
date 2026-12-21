
import type {
  MyTask,
  TaskPriority,
  TaskStatus,
} from "@/app/features/dashboard/page/tasks/types/task";

export const statusConfig: Record<
  TaskStatus,
  { label: string; className: string }
> = {
  backlog: {
    label: "Backlog",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  todo: {
    label: "To Do",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  in_review: {
    label: "In Review",
    className: "bg-violet-50 text-violet-700 border-violet-200",
  },
  changes_requested: {
    label: "Changes Requested",
    className: "bg-orange-50 text-orange-800 border-orange-200",
  },
  done: {
    label: "Done",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export const priorityConfig: Record<
  TaskPriority,
  { label: string; className: string }
> = {
  low: {
    label: "Low",
    className: "text-slate-600 bg-slate-100",
  },
  medium: {
    label: "Medium",
    className: "text-blue-700 bg-blue-50",
  },
  high: {
    label: "High",
    className: "text-orange-700 bg-orange-50",
  },
  urgent: {
    label: "Urgent",
    className: "text-red-700 bg-red-50",
  },
};

export function getTimeRemaining(date: string | null) {
  if (!date) {
    return {
      label: "No deadline",
      className: "text-slate-500",
      overdue: false,
    };
  }

  const now = new Date();
  const deadline = new Date(`${date.slice(0, 10)}T23:59:59`);
  const difference = deadline.getTime() - now.getTime();

  const days = Math.ceil(
    difference / (1000 * 60 * 60 * 24)
  );

  if (difference < 0) {
    return {
      label: "Overdue",
      className: "text-red-600",
      overdue: true,
    };
  }

  if (days === 0) {
    return {
      label: "Due today",
      className: "text-orange-600",
      overdue: false,
    };
  }

  if (days === 1) {
    return {
      label: "1 day left",
      className: "text-orange-600",
      overdue: false,
    };
  }

  if (days <= 3) {
    return {
      label: `${days} days left`,
      className: "text-amber-700",
      overdue: false,
    };
  }

  return {
    label: `${days} days left`,
    className: "text-slate-500",
    overdue: false,
  };
}

export function formatTaskDate(date: string | null) {
  if (!date) return "Not set";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date.slice(0, 10)}T12:00:00`));
}

export function getElapsedTime(date: string) {
  const created = new Date(date).getTime();
  const now = Date.now();

  const minutes = Math.max(
    0,
    Math.floor((now - created) / 60000)
  );

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 30) {
    return `${days}d ago`;
  }

  const months = Math.floor(days / 30);

  return `${months}mo ago`;
}

export function groupTasksByProject(tasks: MyTask[]) {
  const groups = new Map<string, MyTask[]>();

  for (const task of tasks) {
    const existing = groups.get(task.project_id) ?? [];
    existing.push(task);
    groups.set(task.project_id, existing);
  }

  return Array.from(groups.entries()).map(
    ([projectId, projectTasks]) => ({
      projectId,
      projectName: projectTasks[0].project_name,
      organizationName: projectTasks[0].organization_name,
      tasks: projectTasks,
    })
  );
}
