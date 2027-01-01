"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";
import { catchError } from "next/error";
import type { ErrorInfo } from "next/error";
import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-error";

/**
 * Error boundary for one section of the Ship logs pages (Next.js `catchError`). Each section has
 * its own, so one failing does not hide the other. "Retry" clears the failed query and renders
 * the section again, which refetches.
 *
 * Reporting to Sentry belongs here once `@sentry/nextjs` is installed (docs/MONITORING.md).
 *
 * @packageDocumentation
 */

type ShipLogsErrorBoundaryProps = {
  /** What went wrong, for example "Could not load your ship logs". */
  title: string;
  /** Shown instead when the API answers 404. Trying again would not help there. */
  notFound?: ReactNode;
};

function ShipLogsErrorMessage({ title, onRetry }: { title: string; onRetry: () => void }) {
  const queryReset = useQueryErrorResetBoundary();

  return (
    <Alert variant="destructive">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <p>Check your connection and try again.</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            queryReset.reset();
            onRetry();
          }}
        >
          <RotateCw />
          Retry
        </Button>
      </AlertDescription>
    </Alert>
  );
}

function ShipLogsErrorFallback(
  { title, notFound }: ShipLogsErrorBoundaryProps,
  { error, reset }: ErrorInfo,
) {
  if (notFound && error instanceof ApiError && error.status === 404) {
    return notFound;
  }
  return <ShipLogsErrorMessage title={title} onRetry={reset} />;
}

export const ShipLogsErrorBoundary = catchError(ShipLogsErrorFallback);
