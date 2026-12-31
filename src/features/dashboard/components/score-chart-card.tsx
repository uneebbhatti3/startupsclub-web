"use client";

import { Area, AreaChart, CartesianGrid, ReferenceDot, XAxis, YAxis } from "recharts";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardSlice } from "@/features/dashboard/hooks/use-dashboard";
import { formatDateKey } from "@/features/dashboard/lib/dashboard-content";

/**
 * Area chart of the member's rolling score over the last 14 days on a fixed 0 to 100 scale, with
 * the latest point marked and a tooltip per day (mouse, touch or arrow keys). Screen readers also
 * get a one-line summary. `ScoreChartCardSkeleton` is its loading placeholder for `<Suspense>`.
 *
 * @packageDocumentation
 */

const chartConfig = {
  score: { label: "Score", color: "var(--primary)" },
} satisfies ChartConfig;

/** At most this many date labels, so they never run into each other on a phone. */
const maxDateLabels = 4;

/** Evenly spread dates for the axis, always including the first and the last. */
function pickDateLabels(dates: string[]): string[] {
  const count = Math.min(maxDateLabels, dates.length);
  const picked = Array.from({ length: count }, (_, index) => {
    const position = count === 1 ? 0 : Math.round((index * (dates.length - 1)) / (count - 1));
    return dates[position];
  });
  return picked.filter((date) => date !== undefined);
}

type ScoreChartCardProps = {
  className?: string;
};

export function ScoreChartCard({ className }: ScoreChartCardProps) {
  const scores = useDashboardSlice((dashboard) => dashboard.dailyScores);
  const first = scores[0];
  const latest = scores[scores.length - 1];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>
          <h2>14-day accountability score</h2>
        </CardTitle>
        <CardDescription>Daily rolling score out of 100</CardDescription>
        {first && latest ? (
          <CardAction>
            <Badge variant="outline" className="tabular-nums">
              {formatDateKey(first.date)} – {formatDateKey(latest.date)}
            </Badge>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="flex-1">
        {first && latest ? (
          <>
            <p className="sr-only">
              Score went from {first.score} on {formatDateKey(first.date)} to {latest.score} on{" "}
              {formatDateKey(latest.date)}, out of 100.
            </p>
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-56 w-full rounded-md has-focus-visible:ring-3 has-focus-visible:ring-ring/50 lg:h-auto lg:min-h-56 lg:flex-1"
            >
              <AreaChart
                data={scores}
                aria-label="Score by day"
                margin={{ top: 8, right: 24, bottom: 0, left: 24 }}
              >
                <CartesianGrid vertical={false} />
                <YAxis hide domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                <XAxis
                  dataKey="date"
                  ticks={pickDateLabels(scores.map((day) => day.date))}
                  interval={0}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fill: "var(--muted-foreground)" }}
                  tickFormatter={formatDateKey}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(label) =>
                        typeof label === "string" ? formatDateKey(label) : label
                      }
                    />
                  }
                />
                <Area
                  dataKey="score"
                  type="linear"
                  stroke="var(--color-score)"
                  strokeWidth={2}
                  fill="var(--color-score)"
                  fillOpacity={0.15}
                  isAnimationActive={false}
                />
                <ReferenceDot
                  x={latest.date}
                  y={latest.score}
                  r={4}
                  fill="var(--color-score)"
                  stroke="var(--card)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Your score appears here after your first standup.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function ScoreChartCardSkeleton({ className }: ScoreChartCardProps) {
  return (
    <Card className={className} aria-busy="true" aria-label="Loading score chart">
      <CardHeader>
        <Skeleton className="h-5 w-52 max-w-full" />
        <Skeleton className="h-4 w-44 max-w-full" />
      </CardHeader>
      <CardContent className="flex-1">
        <Skeleton className="h-56 w-full lg:flex-1" />
      </CardContent>
    </Card>
  );
}
