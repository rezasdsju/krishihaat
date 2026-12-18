export type AppRole = "user" | "operator" | "admin";

export function getDashboardHomePath(role?: string | null): string {
  if (role === "operator") return "/dashboard/operator";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/user";
}
