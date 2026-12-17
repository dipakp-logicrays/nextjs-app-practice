"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button, Input } from "@/components/ui";

/** Interactive toolbar for customer search and create trigger. */
export function CustomersToolbar() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="w-full sm:max-w-xs">
        <Input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search..."
          aria-label="Search customers"
          leadingIcon={<Search className="h-4 w-4" />}
        />
      </div>

      <Button variant="primary" className="shrink-0">
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Create Customer</span>
      </Button>
    </div>
  );
}
