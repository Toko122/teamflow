
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Building2, Plus } from "lucide-react";

import OrganizationsHeader from "./components/OrganizationsHeader";
import OrganizationsToolbar from "./components/OrganizationsToolbar";
import OrganizationCard from "./components/OrganizationCard";
import CreateOrganizationModal from "./components/CreateOrganizationModal";
import DeleteOrganizationDialog from "./components/DeleteOrganizationDialog";

import type {
  Organization,
  CreateOrganizationData,
} from "./types/organization";

import axios from "@/lib/axios";

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedOrganization, setSelectedOrganization] =
    useState<Organization | null>(null);

  const [error, setError] = useState("");

  const API_URL =
    "/features/dashboard/page/organizations/api/createOrganization";

  // FETCH ORGANIZATIONS
  const fetchOrganizations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(API_URL);

      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.organizations;

      setOrganizations(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("FETCH ORGANIZATIONS ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load organizations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // CREATE ORGANIZATION
  const handleCreateOrganization = async (
    data: CreateOrganizationData
  ) => {
    try {
      const res = await axios.post(API_URL, data);

      const newOrganization = res.data?.organization;

      if (!newOrganization?.id) {
        throw new Error("Invalid create response.");
      }

      setOrganizations((prev) => [
        newOrganization,
        ...prev,
      ]);

      setModalOpen(false);
    } catch (error: any) {
      console.error("CREATE ORGANIZATION ERROR:", error);

      alert(
        error.response?.data?.message ||
          "Failed to create organization."
      );
    }
  };

  // OPEN DELETE DIALOG
  const handleDeleteClick = (organization: Organization) => {
    if (organization.role !== "owner") return;

    setSelectedOrganization(organization);
  };

  // CLOSE DELETE DIALOG
  const handleCloseDeleteDialog = () => {
    if (deletingId) return;

    setSelectedOrganization(null);
  };

  // CONFIRM DELETE
  const handleConfirmDelete = async () => {
    if (!selectedOrganization || deletingId) return;

    const organization = selectedOrganization;

    try {
      setDeletingId(organization.id);
      setError("");

      await axios.delete(API_URL, {
        data: {
          organizationId: organization.id,
        },
      });

      setOrganizations((prev) =>
        prev.filter((item) => item.id !== organization.id)
      );

      setSelectedOrganization(null);
    } catch (error: any) {
      console.error(
        "DELETE ORGANIZATION ERROR:",
        error.response?.data || error
      );

      setError(
        error.response?.data?.message ||
          "Failed to delete organization."
      );

      setSelectedOrganization(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleOrganizationClick = (
    organization: Organization
  ) => {
    console.log("Selected organization:", organization);
  };

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  // SEARCH
  const filteredOrganizations = useMemo(() => {
    const query = search.toLowerCase().trim();

    return organizations.filter((organization) => {
      const name = organization.name?.toLowerCase() ?? "";
      const description =
        organization.description?.toLowerCase() ?? "";

      return (
        name.includes(query) ||
        description.includes(query)
      );
    });
  }, [organizations, search]);

  return (
    <div className="min-h-screen bg-[#F8F9FC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1500px] space-y-7 p-4 sm:p-6 lg:p-8">

        <OrganizationsHeader
          onCreateClick={() => setModalOpen(true)}
        />

        <OrganizationsToolbar
          search={search}
          onSearchChange={setSearch}
        />

        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              My Organizations
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {filteredOrganizations.length} organizations found
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading organizations...
          </div>
        ) : filteredOrganizations.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredOrganizations.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
                onClick={handleOrganizationClick}
                onDelete={handleDeleteClick}
                deleting={deletingId === organization.id}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Building2 size={28} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-gray-900">
              {search
                ? "No organizations found"
                : "No organizations yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              {search
                ? "Try changing your search query."
                : "Create your first organization to bring your team together and manage projects in one place."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                <Plus size={17} />
                Create Organization
              </button>
            )}
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {modalOpen && (
        <CreateOrganizationModal
          onClose={() => setModalOpen(false)}
          onSubmit={handleCreateOrganization}
        />
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      <DeleteOrganizationDialog
        open={!!selectedOrganization}
        organizationName={selectedOrganization?.name || ""}
        loading={
          !!selectedOrganization &&
          deletingId === selectedOrganization.id
        }
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
