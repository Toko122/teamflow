
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import axios from "@/lib/axios";

import type {
  ProjectDetails,
  ProjectTeamMember,
  ProjectPermissions,
} from "../types/project-details";

export function useProjectDetails(projectId: string) {
  const [project, setProject] =
    useState<ProjectDetails | null>(null);

  const [members, setMembers] =
    useState<ProjectTeamMember[]>([]);

  const [permissions, setPermissions] =
    useState<ProjectPermissions | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProject = useCallback(async () => {
    if (!projectId) {
      setLoading(false);
      setError("Project ID is missing.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `/features/dashboard/page/projects/api/${projectId}`
      );

      setProject(response.data.project);
      setMembers(response.data.members ?? []);
      setPermissions(response.data.permissions ?? null);

    } catch (err: any) {
      console.error("PROJECT DETAILS ERROR:", err);

      setProject(null);
      setMembers([]);
      setPermissions(null);

      setError(
        err.response?.data?.message ||
        "Failed to load project."
      );

    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  return {
    project,
    members,
    permissions,

    loading,
    error,

    refresh: fetchProject,
  };
}
