"use client";

import { useEffect, useState } from "react";
import { Pagination } from "@/components/ui";
import { DeleteUserModal } from "@/components/users/DeleteUserModal";
import { UserCards } from "@/components/users/UserCards";
import { UserFormModal } from "@/components/users/UserFormModal";
import { UsersToolbar } from "@/components/users/UsersToolbar";
import { UserTable } from "@/components/users/UserTable";
import { useDebounce } from "@/hooks/useDebounce";
import {
  createUser,
  deleteUser,
  fetchUsers,
  updateUser,
} from "@/lib/api/users";
import type { PaginationMeta } from "@/types/api";
import type { SortOrder, UserDto, UserInput, UserSortField } from "@/types/user";

const PAGE_SIZE = 10;

const INITIAL_META: PaginationMeta = {
  page: 1,
  pageSize: PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

/** Interactive client directory managing user listing, search, sort, and pagination. */
export function UsersDirectoryClient() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(INITIAL_META);
  const [page, setPage] = useState(1);
  const [prevDebouncedSearch, setPrevDebouncedSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<UserSortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);
  if (debouncedSearch !== prevDebouncedSearch) {
    setPrevDebouncedSearch(debouncedSearch);
    setPage(1);
  }

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadUsers() {
      setIsLoading(true);
      setFetchError(null);

      try {
        const result = await fetchUsers(
          {
            page,
            pageSize: PAGE_SIZE,
            search: debouncedSearch.trim() || undefined,
            sortBy,
            sortOrder,
          },
          { signal: controller.signal },
        );

        if (!isActive || controller.signal.aborted) {
          return;
        }

        if (result.data.length === 0 && page > 1) {
          setPage(Math.max(1, page - 1));
          return;
        }

        setUsers(result.data);
        setMeta(result.meta);
      } catch (error) {
        if (!isActive || controller.signal.aborted || isAbortError(error)) {
          return;
        }
        setFetchError(
          error instanceof Error ? error.message : "Failed to load users.",
        );
      } finally {
        if (isActive && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadUsers();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [page, debouncedSearch, sortBy, sortOrder, refreshNonce]);

  const handleSort = (field: UserSortField) => {
    setPage(1);
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const handleOpenCreate = () => {
    setFormMode("create");
    setEditingUser(null);
    setFormServerError(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (user: UserDto) => {
    setFormMode("edit");
    setEditingUser(user);
    setFormServerError(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (isSubmitting) {
      return;
    }
    setIsFormOpen(false);
    setEditingUser(null);
    setFormServerError(null);
  };

  const handleFormSubmit = async (values: UserInput) => {
    setIsSubmitting(true);
    setFormServerError(null);
    try {
      if (formMode === "edit" && editingUser) {
        await updateUser(editingUser.id, values);
      } else {
        await createUser(values);
      }
      setIsFormOpen(false);
      setEditingUser(null);
      setRefreshNonce((prev) => prev + 1);
    } catch (error) {
      setFormServerError(
        error instanceof Error ? error.message : "Failed to save user.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDelete = (user: UserDto) => {
    setDeleteError(null);
    setDeleteTarget(user);
  };

  const handleCloseDelete = () => {
    if (isDeleting) {
      return;
    }
    setDeleteTarget(null);
    setDeleteError(null);
  };

  const handleConfirmDelete = async (user: UserDto) => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteUser(user.id);
      setDeleteTarget(null);
      if (users.length <= 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
      } else {
        setRefreshNonce((prev) => prev + 1);
      }
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Failed to delete user.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const startIndex = (page - 1) * PAGE_SIZE;

  return (
    <div className="flex flex-col gap-6">
      <UsersToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCreateClick={handleOpenCreate}
      />

      {fetchError ? (
        <div
          role="alert"
          className="border-danger-200 bg-danger-50 text-body-2 text-danger-700 rounded-xl border px-4 py-3"
        >
          {fetchError}
        </div>
      ) : null}

      <UserTable
        users={users}
        isLoading={isLoading}
        startIndex={startIndex}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      <UserCards
        users={users}
        isLoading={isLoading}
        startIndex={startIndex}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {meta.totalPages > 0 ? (
        <Pagination
          currentPage={page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
          disabled={isLoading}
        />
      ) : null}

      <UserFormModal
        isOpen={isFormOpen}
        mode={formMode}
        initialUser={editingUser}
        isSubmitting={isSubmitting}
        serverError={formServerError}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
      />

      <DeleteUserModal
        isOpen={deleteTarget !== null}
        user={deleteTarget}
        isDeleting={isDeleting}
        error={deleteError}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
