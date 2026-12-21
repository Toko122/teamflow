
"use client";

import {
  CalendarDays,
  CircleUserRound,
  GripVertical,
  MoreHorizontal,
} from "lucide-react";

import type { DragEvent } from "react";
import type { Task } from "../../types/task";

type Props = {
  task: Task;
  canManage: boolean;
  onEdit: (task: Task) => void;
  onDragStart: (event: DragEvent<HTMLElement>, task: Task) => void;
  onDragEnd: () => void;
};

const priorityStyles = {
  low: "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-400",
  medium: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  high: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
  urgent: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
};

export default function TaskCard({
  task,
  canManage,
  onEdit,
  onDragStart,
  onDragEnd,
}: Props) {
  const isOverdue =
    task.due_date &&
    new Date(`${task.due_date.slice(0, 10)}T23:59:59`) < new Date() &&
    task.status !== "done";

  const formattedDate = task.due_date
    ? new Date(`${task.due_date.slice(0, 10)}T12:00:00`).toLocaleDateString(
        "en-US",
        { month: "short", day: "numeric" }
      )
    : null;

  return (
    <article
      draggable={canManage}
      onDragStart={(event) => onDragStart(event, task)}
      onDragEnd={onDragEnd}
      className={`group rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#1b1e25] ${
        canManage ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {canManage && (
            <GripVertical
              size={16}
              className="text-gray-300 dark:text-gray-600"
            />
          )}

          <span
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${priorityStyles[task.priority]}`}
          >
            {task.priority}
          </span>
        </div>

        {canManage && (
          <button
            type="button"
            aria-label="Edit task"
            title="Edit task"
            onClick={() => onEdit(task)}
            className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <MoreHorizontal size={18} />
          </button>
        )}
      </div>

      <h3 className="text-sm font-semibold leading-5 text-gray-900 dark:text-white">
        {task.title}
      </h3>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 dark:border-white/5">
        <div className="flex min-w-0 items-center gap-2">
          <CircleUserRound size={15} className="shrink-0 text-gray-400" />

          <span className="truncate text-xs text-gray-500 dark:text-gray-400">
            {task.assigned_email || "Unassigned"}
          </span>
        </div>

        {formattedDate && (
          <div
            className={`flex items-center gap-1.5 text-xs ${
              isOverdue
                ? "font-medium text-red-500"
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            <CalendarDays size={14} />
            {formattedDate}
          </div>
        )}
      </div>
    </article>
  );
}
