import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AppShell } from "@/app/(app)/app-shell";

/**
 * Layout for the app (`(app)` route group): the sidebar and header shell. There is no sign-in
 * guard while auth is static (D45). App pages are `noindex` and stay out of the sitemap (D4).
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
