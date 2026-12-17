"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button, Input } from "@/components/ui";

export interface UsersToolbarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onCreateClick?: () => void;
}

/** Interactive toolbar for user search and create trigger. */
export function UsersToolbar({
  searchQuery,
  onSearchChange,
  onCreateClick,
}: UsersToolbarProps = {}) {
  const [localSearchQuery, setLocalSearchQuery] = useState("");
  const isControlled = searchQuery !== undefined;
  const resolvedValue = isControlled ? searchQuery : localSearchQuery;

  const handleChange = (value: string) => {
    if (!isControlled) {
      setLocalSearchQuery(value);
    }
    onSearchChange?.(value);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="w-full sm:max-w-xs">
        <Input
          type="search"
          value={resolvedValue}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Search..."
          aria-label="Search users"
          leadingIcon={<Search className="h-4 w-4" />}
        />
      </div>

      <Button variant="primary" className="shrink-0" onClick={onCreateClick}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Create User</span>
      </Button>
    </div>
  );
}
