"use client";

import { useQuery, useSuspenseQuery } from "@tanstack/react-query";

import type { ApiError } from "@/lib/api-error";
import { getDashboard } from "@/features/dashboard/services/dashboard-service";
import type { Dashboard } from "@/features/dashboard/types/dashboard-types";

/**
 * Query hooks for the signed-in member's dashboard. Both read a slice of one shared request
 * through `select`.
 *
 * - `useDashboardSlice` (the cards) suspends while loading, so every card can sit in its own
 *   `<Suspense>` with its own skeleton; a failure is thrown to `DashboardErrorBoundary`.
 * - `useDashboardHeader` (the page header) never suspends or throws, so the greeting stays on
 *   screen while the data loads and when it fails.
 *
 * @packageDocumentation
 */

export const dashboardQueryKeys = {
  summary: ["dashboard", "summary"],
} as const;

export function useDashboardSlice<TSlice>(select: (dashboard: Dashboard) => TSlice): TSlice {
  return useSuspenseQuery<Dashboard, ApiError, TSlice>({
    queryKey: dashboardQueryKeys.summary,
    queryFn: getDashboard,
    select,
  }).data;
}

export type DashboardHeaderSlice = {
  season: Dashboard["season"];
  hasPostedToday: boolean;
};

function selectHeader(dashboard: Dashboard): DashboardHeaderSlice {
  return { season: dashboard.season, hasPostedToday: dashboard.today !== null };
}

export function useDashboardHeader() {
  return useQuery<Dashboard, ApiError, DashboardHeaderSlice>({
    queryKey: dashboardQueryKeys.summary,
    queryFn: getDashboard,
    select: selectHeader,
  });
}
