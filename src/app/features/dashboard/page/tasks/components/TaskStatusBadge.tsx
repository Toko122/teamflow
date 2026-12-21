
import type { TaskStatus } from "../types/task";
import { statusConfig } from "@/lib/task-utils";

export default function TaskStatusBadge({
  status,
}: {
  status: TaskStatus;
}) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
