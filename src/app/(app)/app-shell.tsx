"use client";

import type { ReactNode } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { NavUser } from "@/components/nav-user";
import { demoUser } from "@/features/auth/lib/auth-config";
import DashboardLayout from "@/layouts/dashboard-layout";

/**
 * The shell for every page in `(app)`. It composes the `auth` feature with the shared sidebar (a
 * shared component may not import a feature). There is no sign-in guard while auth is static
 * (D45): the pages are open to everyone and show the demo member. A client component because the
 * sidebar passes icon components to its client-side links.
 *
 * @packageDocumentation
 */

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <DashboardLayout sidebar={<AppSidebar variant="inset" footer={<NavUser user={demoUser} />} />}>
      {children}
    </DashboardLayout>
  );
}
