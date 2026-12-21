
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

import axios from "@/lib/axios";

import { Button } from "@/components/ui/button";

import InvitationHeader from "./components/InvitationHeader";
import InviteForm from "./components/InviteForm";
import InvitationsTable from "./components/InvitationsTable";

import type {
  Invitation,
  InvitationProject,
  ProjectMemberRole,
} from "./types/invitation";

export type InvitationView =
  | "all"
  | "received"
  | "sent"
  | "members";

export default function InvitationPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [projects, setProjects] = useState<InvitationProject[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<InvitationView>("all");

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const [invitationsResponse, projectsResponse] =
        await Promise.all([
          axios.get("/features/dashboard/page/invitation/api"),
          axios.get(
            "/features/dashboard/page/invitation/api/invitations/projects"
          ),
        ]);

      setInvitations(
        invitationsResponse.data.invitations || []
      );

      setProjects(
        projectsResponse.data.projects || []
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load invitations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Accept or reject invitation.
  const handleRespond = async (
    invitationId: string,
    action: "accept" | "reject"
  ) => {
    try {
      await axios.patch(
        `/features/dashboard/page/invitation/api/${invitationId}/respond`,
        { action }
      );

      await fetchData();

      window.dispatchEvent(
        new Event("teamflow:invitations-updated")
      );
    } catch (err: any) {
      console.error(
        "RESPOND INVITATION:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to process invitation."
      );

      throw err;
    }
  };

  // Change project member role.
  const handleChangeRole = async (
    projectId: string,
    userId: string,
    role: ProjectMemberRole
  ) => {
    try {
      setError("");

      await axios.patch(
        `/features/dashboard/page/invitation/api/members/${projectId}/${userId}`,
        { role }
      );

      await fetchData();
    } catch (err: any) {
      console.error(
        "CHANGE MEMBER ROLE:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to update member role."
      );

      throw err;
    }
  };

  // Remove member from project.
  const handleRemoveMember = async (
    projectId: string,
    userId: string
  ) => {
    try {
      setError("");

      // Optimistically remove the member from the UI.
      setInvitations((previous) =>
        previous.filter(
          (invitation) =>
            !(
              invitation.direction === "sent" &&
              invitation.project_id === projectId &&
              invitation.recipient_id === userId
            )
        )
      );

      await axios.delete(
        `/features/dashboard/page/invitation/api/members/${projectId}/${userId}`
      );

      await fetchData();

      window.dispatchEvent(
        new Event("teamflow:invitations-updated")
      );
    } catch (err: any) {
      console.error(
        "REMOVE PROJECT MEMBER:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to remove member."
      );

      // Restore current server data if the request failed.
      await fetchData();

      throw err;
    }
  };

  // Calculate counts.
  const pendingCount = invitations.filter(
    (invitation) =>
      invitation.direction === "received" &&
      invitation.status === "pending"
  ).length;

  const membersCount = invitations.filter(
    (invitation) =>
      invitation.direction === "sent" &&
      invitation.status === "accepted" &&
      invitation.recipient_id !== null &&
      invitation.project_role !== null
  ).length;

  // Filter data for the selected tab.
  const filteredInvitations = useMemo(() => {
    switch (filter) {
      case "received":
        return invitations.filter(
          (invitation) =>
            invitation.direction === "received"
        );

      case "sent":
        return invitations.filter(
          (invitation) =>
            invitation.direction === "sent" &&
            invitation.status === "pending"
        );

      case "members":
        return invitations.filter(
          (invitation) =>
            invitation.direction === "sent" &&
            invitation.status === "accepted" &&
            invitation.recipient_id !== null &&
            invitation.project_role !== null
        );

      case "all":
      default:
        return invitations;
    }
  }, [invitations, filter]);

  const tabs: {
    value: InvitationView;
    label: string;
    count?: number;
  }[] = [
    {
      value: "all",
      label: "All invitations",
      count: invitations.length,
    },
    {
      value: "received",
      label: "Received",
      count: invitations.filter(
        (item) => item.direction === "received"
      ).length,
    },
    {
      value: "sent",
      label: "Sent",
      count: invitations.filter(
        (item) =>
          item.direction === "sent" &&
          item.status === "pending"
      ).length,
    },
    {
      value: "members",
      label: "Members",
      count: membersCount,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8">
      <InvitationHeader
        total={invitations.length}
        pending={pendingCount}
      />

      <InviteForm
        projects={projects}
        onSent={fetchData}
      />

      <section className="space-y-5">
        {/* Section header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              Invitation activity
            </h2>

            <p className="text-sm text-muted-foreground">
              Manage invitations and project members.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 border-b pb-3">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === tab.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label}

              <span
                className={`rounded-md px-1.5 py-0.5 text-xs ${
                  filter === tab.value
                    ? "bg-primary-foreground/15"
                    : "bg-muted"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/20 p-8 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />

            <p className="text-sm text-destructive">
              {error}
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
            >
              Try again
            </Button>
          </div>
        )}

        {/* Table */}
        {!error && (
          <InvitationsTable
            invitations={filteredInvitations}
            loading={loading}
            view={filter}
            onRespond={handleRespond}
            onChangeRole={handleChangeRole}
            onRemoveMember={handleRemoveMember}
          />
        )}
      </section>
    </div>
  );
}
