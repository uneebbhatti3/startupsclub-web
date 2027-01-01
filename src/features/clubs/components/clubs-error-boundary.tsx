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
 * Error boundary for one section of the Clubs pages (Next.js `catchError`). Each section has
 * its own, so one failing does not hide the other. "Retry" clears the failed query and renders
 * the section again, which refetches.
 *
 * Reporting to Sentry belongs here once `@sentry/nextjs` is installed (docs/MONITORING.md).
 *
 * @packageDocumentation
 */

type ClubsErrorBoundaryProps = {
  /** What went wrong, for example "Could not load the clubs". */
  title: string;
  /** Shown instead when the API answers 404. Trying again would not help there. */
  notFound?: ReactNode;
};

function ClubsErrorMessage({ title, onRetry }: { title: string; onRetry: () => void }) {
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

function ClubsErrorFallback(
  { title, notFound }: ClubsErrorBoundaryProps,
  { error, reset }: ErrorInfo,
) {
  if (notFound && error instanceof ApiError && error.status === 404) {
    return notFound;
  }
  return <ClubsErrorMessage title={title} onRetry={reset} />;
}

export const ClubsErrorBoundary = catchError(ClubsErrorFallback);
