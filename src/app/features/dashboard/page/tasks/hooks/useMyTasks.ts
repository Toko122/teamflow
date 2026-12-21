"use client";

import { useCallback, useEffect, useState } from "react";
import type { MyTask, TaskStatus } from "../types/task";

export function useMyTasks() {
  const [tasks, setTasks] = useState<MyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] =
    useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] =
    useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setError(null);

      const response = await fetch(
        "/features/dashboard/page/tasks/api",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tasks");
      }

      setTasks(data.tasks ?? []);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTaskStatus = useCallback(
    async (
      task: MyTask,
      status: TaskStatus,
      submissionDescription?: string
    ) => {
      if (updatingTaskId) return false;

      try {
        setUpdatingTaskId(task.id);
        setActionError(null);

        const response = await fetch(
          `/features/dashboard/page/projects/api/${task.project_id}/tasks`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              taskId: task.id,
              status,
              ...(status === "in_review"
                ? { submissionDescription }
                : {}),
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to update task status"
          );
        }

        await fetchTasks();

        return true;
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "Failed to update task status"
        );

        return false;
      } finally {
        setUpdatingTaskId(null);
      }
    },
    [fetchTasks, updatingTaskId]
  );

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    updatingTaskId,
    error,
    actionError,
    refresh: fetchTasks,
    updateTaskStatus,
  };
}