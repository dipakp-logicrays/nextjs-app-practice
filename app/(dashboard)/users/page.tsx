import { UsersToolbar } from "@/components/users/UsersToolbar";

const TABLE_COLUMNS = [
  "#",
  "First Name",
  "Last Name",
  "Date of Birth",
  "Phone Number",
  "Email",
  "B A N",
  "Actions",
] as const;

/** Starter Users page with header, toolbar, and empty-state containers. */
export default function UsersPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2 text-neutral-900">Users</h1>
        <p className="text-body-2 text-neutral-500">
          Manage user accounts, contact details, and bank information.
        </p>
      </div>

      <UsersToolbar />

      {/* Desktop table container */}
      <div className="border-border bg-surface hidden overflow-hidden rounded-xl border shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-border bg-neutral-50 border-b">
              <tr>
                {TABLE_COLUMNS.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="text-overline px-6 py-3.5 text-neutral-500"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  colSpan={TABLE_COLUMNS.length}
                  className="text-body-2 px-6 py-12 text-center text-neutral-500"
                >
                  No users found. Click Create User to add your first record.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile card container */}
      <div
        data-testid="users-mobile-container"
        className="border-border bg-surface rounded-xl border p-6 text-center shadow-xs md:hidden"
      >
        <p className="text-body-2 text-neutral-500">
          No users found. Tap Create User to add your first record.
        </p>
      </div>
    </div>
  );
}
