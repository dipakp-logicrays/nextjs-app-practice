import { getUsersSummary } from "@/services/user.service";

/** Async Server Component displaying live total user count on the dashboard. */
export async function UsersSummaryMetric() {
  const { totalUsers } = await getUsersSummary();
  const label = totalUsers === 1 ? "1 user" : `${totalUsers} users`;

  return (
    <span className="bg-primary-50 text-primary-700 text-caption inline-flex items-center rounded-full px-2.5 py-1 font-medium">
      {label}
    </span>
  );
}
