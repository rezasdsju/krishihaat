export type AppRole = "user" | "operator" | "admin";

export type RoleCtaAudience = "guest" | "buyer" | "operator" | "admin";

export interface RoleSecondaryCta {
  audience: RoleCtaAudience;
  href: string;
}

export function getDashboardHomePath(role?: string | null): string {
  if (role === "operator") return "/dashboard/operator";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/user";
}

export function getRoleSecondaryCta(role?: string | null): RoleSecondaryCta {
  if (role === "operator") {
    return {
      audience: "operator",
      href: "/dashboard/operator/add-batch",
    };
  }

  if (role === "admin") {
    return {
      audience: "admin",
      href: "/dashboard/admin",
    };
  }

  if (role === "user") {
    return {
      audience: "buyer",
      href: "/dashboard/user/orders",
    };
  }

  return {
    audience: "guest",
    href: "/register",
  };
}
