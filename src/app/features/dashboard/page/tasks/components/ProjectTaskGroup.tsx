
import {
  FolderKanban,
  Building2,
  ListChecks,
} from "lucide-react";

import type {
  ProjectTaskGroup as ProjectTaskGroupType,
  MyTask,
  TaskStatus,
} from "../types/task";

import MyTaskCard from "./MyTaskCard";

type Props = {
  group: ProjectTaskGroupType;
  onStatusChange: (
    task: MyTask,
    status: TaskStatus
  ) => Promise<boolean>;
  updatingTaskId: string | null;
};

export default function ProjectTaskGroup({
  group,
  onStatusChange,
  updatingTaskId,
}: Props) {
  const completed = group.tasks.filter(
    (task) => task.status === "done"
  ).length;

  const progress = group.tasks.length
    ? Math.round(
        (completed / group.tasks.length) * 100
      )
    : 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50/70 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
              <FolderKanban className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="truncate font-semibold text-slate-900">
                {group.projectName}
              </h2>

              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {group.organizationName && (
                  <>
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{group.organizationName}</span>
                    <span>·</span>
                  </>
                )}

                <ListChecks className="h-3.5 w-3.5" />
                <span>{group.tasks.length} tasks</span>
              </div>
            </div>
          </div>

          <div className="w-full sm:w-44">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-slate-500">
                Completion
              </span>

              <span className="font-medium text-slate-700">
                {progress}%
              </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-violet-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 p-3 sm:p-5">
        {group.tasks.map((task) => (
          <MyTaskCard
            key={task.id}
            task={task}
            onStatusChange={onStatusChange}
            updating={updatingTaskId === task.id}
            anotherTaskUpdating={Boolean(
              updatingTaskId && updatingTaskId !== task.id
            )}
          />
        ))}
      </div>
    </section>
  );
}
