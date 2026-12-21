
"use client";

import { Plus } from "lucide-react";
import type { DragEvent } from "react";

import TaskCard from "./TaskCard";

import type {
  Task,
  TaskStatus,
} from "../../types/task";

type Props = {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onCreateTask: () => void;
  canCreate: boolean;
  canManage: boolean;
  onEditTask: (task: Task) => void;
  onDragStart: (event: DragEvent<HTMLElement>, task: Task) => void;
  onDragEnd: () => void;
  onDropTask: (event: DragEvent<HTMLDivElement>, status: TaskStatus) => void;
  isDragging: boolean;
};

const statusColors: Record<TaskStatus, string> = {
  backlog: "bg-gray-400",
  todo: "bg-blue-500",
  in_progress: "bg-amber-500",
  in_review: "bg-violet-500",
  changes_requested: "bg-orange-500",
  done: "bg-emerald-500",
};

export default function TaskColumn({
  title,
  status,
  tasks,
  onCreateTask,
  canCreate,
  canManage,
  onEditTask,
  onDragStart,
  onDragEnd,
  onDropTask,
  isDragging,
}: Props) {
  return (
    <section className="flex min-w-0 flex-1 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className={`h-2.5 w-2.5 rounded-full ${statusColors[status]}`} />

          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            {title}
          </h3>

          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500 dark:bg-white/5 dark:text-gray-400">
            {tasks.length}
          </span>
        </div>

        {canCreate && status === "todo" && (
          <button
            type="button"
            onClick={onCreateTask}
            title="Create task"
            className="cursor-pointer rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Plus size={17} />
          </button>
        )}
      </div>

      <div
        onDragOver={(event) => {
          if (!canManage) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
        }}
        onDrop={(event) => onDropTask(event, status)}
        className={`flex min-h-[180px] flex-col gap-3 rounded-xl p-2 transition-colors ${
          isDragging
            ? "bg-blue-50/80 ring-2 ring-inset ring-blue-300 dark:bg-blue-500/10 dark:ring-blue-500/40"
            : "bg-gray-50/80 dark:bg-white/[0.025]"
        }`}
      >
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              canManage={canManage}
              onEdit={onEditTask}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-gray-200 py-8 text-xs text-gray-400 dark:border-white/10">
            {canManage && isDragging
              ? "Drop task here"
              : "No tasks yet"}
          </div>
        )}
      </div>
    </section>
  );
}
