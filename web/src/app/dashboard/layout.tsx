import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
