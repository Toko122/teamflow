
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, Building2 } from "lucide-react";

import axios from "@/lib/axios";

import type {
  Organization,
  Project,
} from "./types/organization";

import OrganizationBreadcrumb from "./components/OrganizationBreadcrumb";
import OrganizationHeader from "./components/OrganizationHeader";
import OrganizationStats from "./components/OrganizationStats";
import OrganizationProjects from "./components/OrganizationProjects";

export default function OrganizationPage() {
  const params = useParams<{ id: string }>();
  const organizationId = params.id;

  const [organization, setOrganization] =
    useState<Organization | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchOrganizationData = async () => {
      if (!organizationId) {
        setError("Organization ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `/features/dashboard/page/organizations/api/getOrganizationOverview/${organizationId}`
        );

        if (cancelled) return;

        setOrganization(response.data.organization);
        setProjects(response.data.projects || []);
      } catch (err: unknown) {
        console.error("Organization fetch error:", err);

        if (cancelled) return;

        setOrganization(null);
        setProjects([]);

        setError("Failed to load organization data.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrganizationData();

    return () => {
      cancelled = true;
    };
  }, [organizationId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <Building2 className="h-12 w-12 text-gray-300" />

        <h2 className="text-xl font-bold text-gray-900">
          Organization not found
        </h2>

        <p className="text-sm text-gray-500">
          {error || "This organization is unavailable."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8">
      <OrganizationBreadcrumb
        organizationName={organization.name}
      />

      <OrganizationHeader
        organization={organization}
      />

      <OrganizationStats
        projectsCount={projects.length}
        createdAt={organization.created_at}
      />

      <OrganizationProjects
        projects={projects}
      />
    </div>
  );
}
