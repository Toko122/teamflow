
"use client";

import { useMemo, useState, type DragEvent } from "react";

import {
  AlertCircle,
  ClipboardList,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";

import { useProjectTasks } from "../../hooks/useProjectTasks";

import CreateTaskModal from "./CreateTaskModal";
import EditTaskModal from "./EditTaskModal";
import TaskColumn from "./TaskColumn";

import type {
  ProjectPermissions,
  ProjectTeamMember,
} from "../../types/project-details";

import type {
  Task,
  TaskColumn as TaskColumnType,
  TaskStatus,
} from "../../types/task";

type Props = {
  projectId: string;
  members: ProjectTeamMember[];
  permissions: ProjectPermissions;
};

const columns: TaskColumnType[] = [
  { id: "backlog", title: "Backlog" },
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "in_review", title: "In Review" },
  { id: "changes_requested", title: "Changes Requested" },
  { id: "done", title: "Done" },
];

export default function TaskBoard({
  projectId,
  members,
  permissions,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);

  const {
    tasks,
    loading,
    creating,
    updating,
    error,
    fetchTasks,
    createTask,
    updateTask,
  } = useProjectTasks({ projectId });

  const canManage =
    permissions.role === "owner" ||
    permissions.role === "admin";

  const groupedTasks = useMemo(() => {
    const groups: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      in_review: [],
      changes_requested: [],
      done: [],
    };

    tasks.forEach((task) => {
      groups[task.status].push(task);
    });

    return groups;
  }, [tasks]);

  const totalTasks = tasks.length;
  const completedTasks = groupedTasks.done.length;

  const completion = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const handleDragStart = (
    event: DragEvent<HTMLElement>,
    task: Task
  ) => {
    if (!canManage) {
      event.preventDefault();
      return;
    }

    setDraggedTaskId(task.id);

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", task.id);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
  };

  const handleDropTask = async (
    event: DragEvent<HTMLDivElement>,
    targetStatus: TaskStatus
  ) => {
    event.preventDefault();

    if (!canManage || movingTaskId) return;

    const taskId = event.dataTransfer.getData("text/plain");

    if (!taskId) {
      setDraggedTaskId(null);
      return;
    }

    const task = tasks.find((item) => item.id === taskId);

    setDraggedTaskId(null);

    if (!task || task.status === targetStatus) return;

    setMovingTaskId(taskId);

    await updateTask(taskId, {
      status: targetStatus,
    });

    setMovingTaskId(null);
  };

  const handleEditSubmit = async (data: {
    title: string;
    description: string;
    priority: Task["priority"];
    assignedTo: string | null;
    dueDate: string | null;
  }) => {
    if (!editingTask) return false;

    const success = await updateTask(editingTask.id, data);

    if (success) {
      setEditingTask(null);
    }

    return success;
  };

  return (
    <section className="mt-8 space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList size={20} className="text-blue-600" />

            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Task Board
            </h2>
          </div>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage and track project tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchTasks}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          {canManage && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={17} />
              Create task
            </button>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#1b1e25]">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Total tasks
          </p>

          <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">
            {totalTasks}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#1b1e25]">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Completed
          </p>

          <p className="mt-2 text-2xl font-semibold text-emerald-600">
            {completedTasks}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#1b1e25]">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Task completion
            </p>

            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {completion}%
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Board */}
      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center gap-3 text-sm text-gray-500">
          <Loader2 size={20} className="animate-spin" />
          Loading tasks...
        </div>
      ) : (
        <div role="region" aria-label="Task board, scroll horizontally to see all statuses" tabIndex={0} className="min-w-0 overflow-x-auto overscroll-x-contain pb-4">
          <div className="flex min-w-max gap-4">
            {columns.map((column) => (
              <div key={column.id} className="w-[min(290px,calc(100vw-3rem))] shrink-0">
                <TaskColumn
                  title={column.title}
                  status={column.id}
                  tasks={groupedTasks[column.id]}
                  canCreate={canManage}
                  canManage={canManage}
                  onCreateTask={() => setModalOpen(true)}
                  onEditTask={setEditingTask}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDropTask={handleDropTask}
                  isDragging={Boolean(draggedTaskId)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create modal */}
      <CreateTaskModal
        open={modalOpen}
        members={members}
        loading={creating}
        onClose={() => setModalOpen(false)}
        onSubmit={createTask}
      />

      {/* Edit modal */}
      <EditTaskModal
        open={Boolean(editingTask)}
        task={editingTask}
        members={members}
        loading={updating}
        onClose={() => setEditingTask(null)}
        onSubmit={handleEditSubmit}
      />

      {movingTaskId && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-lg dark:border-white/10 dark:bg-[#1b1e25] dark:text-gray-200">
          <Loader2 size={16} className="animate-spin text-blue-600" />
          Updating task...
        </div>
      )}
    </section>
  );
}
