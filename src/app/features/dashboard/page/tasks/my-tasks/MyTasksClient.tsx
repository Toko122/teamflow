
"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { useMyTasks } from "../hooks/useMyTasks";

import MyTasksHeader from "../components/MyTasksHeader";
import MyTasksStats from "../components/MyTasksStats";
import MyTasksFilters from "../components/MyTasksFilters";
import ProjectTaskGroup from "../components/ProjectTaskGroup";

import { groupTasksByProject } from "@/lib/task-utils";

import type {
  MyTask,
  TaskStatus,
} from "../types/task";

export default function MyTasksClient() {
  const {
    tasks,
    loading,
    updatingTaskId,
    error,
    actionError,
    refresh,
    updateTaskStatus,
  } = useMyTasks();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        (task.description ?? "").toLowerCase().includes(query) ||
        task.project_name.toLowerCase().includes(query) ||
        (task.organization_name ?? "").toLowerCase().includes(query);

      const matchesStatus =
        !status || task.status === status;

      const matchesPriority =
        !priority || task.priority === priority;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [tasks, search, status, priority]);

  const projectGroups = useMemo(
    () => groupTasksByProject(filteredTasks),
    [filteredTasks]
  );

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
  };

  const handleStatusChange = (
    task: MyTask,
    nextStatus: TaskStatus
  ) => {
    return updateTaskStatus(task, nextStatus);
  };

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 pb-10">
      <MyTasksHeader
        onRefresh={refresh}
        loading={loading}
        totalTasks={tasks.length}
      />

      {!error && (
        <MyTasksStats tasks={tasks} />
      )}

      <MyTasksFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        priority={priority}
        setPriority={setPriority}
        onClear={clearFilters}
      />

      {actionError && !loading && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />

          <div>
            <p className="font-semibold">
              Could not update task
            </p>
            <p className="mt-1">{actionError}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="h-20 bg-slate-100" />

              <div className="space-y-3 p-5">
                <div className="h-5 w-1/3 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>

          <h3 className="font-semibold text-slate-900">
            Could not load your tasks
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {error}
          </p>

          <Button
            onClick={refresh}
            variant="outline"
            className="mt-5"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Try again
          </Button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
            <ClipboardList className="h-7 w-7" />
          </div>

          <h3 className="text-lg font-semibold text-slate-900">
            No tasks assigned yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Tasks assigned to you across your projects will
            appear here. Once a project manager assigns work,
            you will find it organized by project.
          </p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center">
          <SearchEmpty />

          <h3 className="mt-3 font-semibold text-slate-900">
            No matching tasks
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Try changing your search or filters.
          </p>

          <Button
            variant="outline"
            onClick={clearFilters}
            className="mt-4"
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {filteredTasks.length}
              </span>{" "}
              of {tasks.length} tasks
            </p>

            <p className="text-xs text-slate-400">
              {projectGroups.length}{" "}
              {projectGroups.length === 1
                ? "project"
                : "projects"}
            </p>
          </div>

          {projectGroups.map((group) => (
            <ProjectTaskGroup
              key={group.projectId}
              group={group}
              onStatusChange={handleStatusChange}
              updatingTaskId={updatingTaskId}
            />
          ))}
        </div>
      )}

      {!loading && !error && tasks.length > 0 && (
        <div className="flex items-center gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400">
          <CheckCircle2 className="h-4 w-4" />
          Your personal task overview is up to date.
        </div>
      )}
    </div>
  );
}

function SearchEmpty() {
  return (
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
      <ClipboardList className="h-6 w-6" />
    </div>
  );
}
