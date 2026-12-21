
"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  CreateTaskInput,
  Task,
  UpdateTaskInput,
} from "../types/task";

type Props = {
  projectId: string;
};

type ApiResponse<T> = {
  message?: string;
  tasks?: T[];
  task?: T;
  role?: string;
};

async function readApiResponse<T>(
  response: Response
): Promise<ApiResponse<T>> {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text) as ApiResponse<T>;
  } catch {
    console.error("[TASK API] Invalid JSON response:", text);
    throw new Error("Server returned an invalid response.");
  }
}

export function useProjectTasks({ projectId }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const baseUrl = projectId
    ? `/features/dashboard/page/projects/api/${encodeURIComponent(
        projectId
      )}/tasks`
    : "";

  const fetchTasks = useCallback(async () => {
    if (!projectId) {
      console.error("[TASK HOOK] Project ID is missing.");

      setTasks([]);
      setError("Project ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setError(null);

      console.log("[TASK HOOK] Fetching tasks:", baseUrl);

      const response = await fetch(baseUrl, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await readApiResponse<Task>(response);

      console.log("[TASK HOOK] GET status:", response.status);
      console.log("[TASK HOOK] GET response:", data);

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to fetch tasks (${response.status})`
        );
      }

      setTasks(data.tasks ?? []);
    } catch (err) {
      console.error("[TASK HOOK] Fetch error:", err);

      setTasks([]);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while fetching tasks."
      );
    } finally {
      setLoading(false);
    }
  }, [baseUrl, projectId]);

  const createTask = async (
    input: CreateTaskInput
  ): Promise<boolean> => {
    if (!projectId) {
      setError("Project ID is missing.");
      return false;
    }

    try {
      setCreating(true);
      setError(null);

      console.log("[TASK HOOK] Creating task:", {
        url: baseUrl,
        input,
      });

      const response = await fetch(baseUrl, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      const data = await readApiResponse<Task>(response);

      console.log("[TASK HOOK] POST status:", response.status);
      console.log("[TASK HOOK] POST response:", data);

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to create task (${response.status})`
        );
      }

      await fetchTasks();

      return true;
    } catch (err) {
      console.error("[TASK HOOK] Create error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to create task."
      );

      return false;
    } finally {
      setCreating(false);
    }
  };

  const updateTask = async (
    taskId: string,
    input: UpdateTaskInput
  ): Promise<boolean> => {
    if (!projectId) {
      setError("Project ID is missing.");
      return false;
    }

    if (!taskId) {
      setError("Task ID is missing.");
      return false;
    }

    try {
      setUpdating(true);
      setError(null);

      const requestBody = {
        taskId,
        ...input,
      };

      console.log("[TASK HOOK] Updating task:", {
        url: baseUrl,
        body: requestBody,
      });

      const response = await fetch(baseUrl, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await readApiResponse<Task>(response);

      console.log("[TASK HOOK] PATCH status:", response.status);
      console.log("[TASK HOOK] PATCH response:", data);

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to update task (${response.status})`
        );
      }

      await fetchTasks();

      return true;
    } catch (err) {
      console.error("[TASK HOOK] Update error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to update task."
      );

      return false;
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    creating,
    updating,
    error,
    fetchTasks,
    createTask,
    updateTask,
  };
}
