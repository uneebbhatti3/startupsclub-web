"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";
import { catchError } from "next/error";
import type { ErrorInfo } from "next/error";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/**
 * Error boundary for one card of the Standups page (Next.js `catchError`). Each card has its own,
 * so one failing card does not hide the other. "Retry" clears the failed query and renders the
 * card again, which refetches.
 *
 * Reporting to Sentry belongs here once `@sentry/nextjs` is installed (docs/MONITORING.md).
 *
 * @packageDocumentation
 */

type StandupErrorBoundaryProps = {
  /** What went wrong, for example "Could not load today's standup". */
  title: string;
};

function StandupErrorMessage({ title, onRetry }: { title: string; onRetry: () => void }) {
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

function StandupErrorFallback({ title }: StandupErrorBoundaryProps, { reset }: ErrorInfo) {
  return <StandupErrorMessage title={title} onRetry={reset} />;
}

export const StandupErrorBoundary = catchError(StandupErrorFallback);
