import { UsersDirectoryClient } from "@/components/users/UsersDirectoryClient";

/** Users directory page with header and interactive CRUD directory client. */
export default function UsersPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2 text-neutral-900">Users</h1>
        <p className="text-body-2 text-neutral-500">
          Manage user accounts, contact details, and bank information.
        </p>
      </div>

      <UsersDirectoryClient />
    </div>
  );
}
