"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";
import { catchError } from "next/error";
import type { ErrorInfo } from "next/error";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/**
 * Error boundary for one section of the Forum page (Next.js `catchError`). Each section has
 * its own, so one failing does not hide the other. "Retry" clears the failed query and renders
 * the section again, which refetches.
 *
 * Reporting to Sentry belongs here once `@sentry/nextjs` is installed (docs/MONITORING.md).
 *
 * @packageDocumentation
 */

type ForumErrorBoundaryProps = {
  /** What went wrong, for example "Could not load the messages". */
  title: string;
  /** For example a margin, where the message has no space around it. */
  className?: string;
};

type ForumErrorMessageProps = ForumErrorBoundaryProps & { onRetry: () => void };

function ForumErrorMessage({ title, className, onRetry }: ForumErrorMessageProps) {
  const queryReset = useQueryErrorResetBoundary();

  return (
    <Alert variant="destructive" className={className}>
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

function ForumErrorFallback({ title, className }: ForumErrorBoundaryProps, { reset }: ErrorInfo) {
  return <ForumErrorMessage title={title} className={className} onRetry={reset} />;
}

export const ForumErrorBoundary = catchError(ForumErrorFallback);
