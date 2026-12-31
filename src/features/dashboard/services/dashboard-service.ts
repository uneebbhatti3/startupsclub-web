import { formatDoneCount, toDateKey } from "@/features/dashboard/lib/dashboard-content";
import type {
  DailyScore,
  Dashboard,
  StandupItem,
  TodayStandup,
  ToggleStandupItemInput,
} from "@/features/dashboard/types/dashboard-types";

/**
 * Dashboard calls. The backend has no dashboard endpoint yet, so every function is a fixture that
 * waits briefly and returns believable data (docs/STATE_AND_DATA.md section 3). Each one names the
 * endpoint that replaces it. Nothing is stored: a refresh shows the fixture again.
 *
 * @packageDocumentation
 */

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** An ISO time at a local clock time, `daysAgo` days before today. */
function localTime(now: Date, daysAgo: number, hours: number, minutes: number): string {
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - daysAgo,
    hours,
    minutes,
  ).toISOString();
}

// FIXTURE: 14 days of scores. The last equals the weekly score (88) and the one a week earlier is
// 6 points lower, matching its change from last week.
const dailyScoreValues = [70, 72, 73, 71, 76, 79, 82, 81, 83, 84, 86, 85, 87, 88];

function dailyScoresFixture(now: Date): DailyScore[] {
  return dailyScoreValues.map((score, index) => {
    const daysAgo = dailyScoreValues.length - 1 - index;
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    return { date: toDateKey(date), score };
  });
}

/** Posted at 9:14 AM, or at the start of today when it is earlier than that, never in the future. */
function todayFixture(now: Date): TodayStandup {
  const usual = localTime(now, 0, 9, 14);
  return {
    id: "standup-today",
    postedAt: new Date(usual) <= now ? usual : localTime(now, 0, 0, 0),
    items: [
      { id: "item-1", text: "Finish GST invoice PDF export", done: true },
      { id: "item-2", text: "Fix email verification redirect", done: true },
      { id: "item-3", text: "Reply to 3 Lahore beta testers", done: true },
      { id: "item-4", text: "Write pricing page copy", done: false },
      { id: "item-5", text: "Record 2-minute product demo", done: false },
    ],
    blockers: null,
  };
}

/** The signed-in member's dashboard. */
export async function getDashboard(): Promise<Dashboard> {
  // FIXTURE: replace with `apiClient.get<ApiSuccess<Dashboard>>("/me/dashboard")` (body TO CONFIRM).
  await wait(400);
  const now = new Date();
  const today = todayFixture(now);
  return {
    today,
    season: { number: 4, week: 4, weeks: 6 },
    streak: { current: 12, longestThisSeason: 12 },
    weeklyScore: { score: 88, changeFromLastWeek: 6, consistency: 38, completion: 22 },
    club: {
      id: "club-1",
      name: "Lahore Builders",
      rank: 1,
      clubCount: 12,
      averageScore: 86.4,
      memberCount: 18,
    },
    shipLogs: { confirmed: 9, waiting: 2 },
    dailyScores: dailyScoresFixture(now),
    recentActivity: [
      {
        id: "activity-1",
        event: "Daily standup",
        detail: `${formatDoneCount(today.items)} goals completed`,
        status: "posted",
        occurredAt: today.postedAt,
        standupId: today.id,
      },
      {
        id: "activity-2",
        event: "GitHub ship log",
        detail: "feat: GST invoice PDF generator",
        status: "pending",
        occurredAt: localTime(now, 1, 18, 40),
        standupId: null,
      },
      {
        id: "activity-3",
        event: "Bilal Raza",
        detail: "Confirmed ship log in Lahore Builders",
        status: "shipped",
        occurredAt: localTime(now, 1, 16, 5),
        standupId: null,
      },
    ],
  };
}

/** Ticks or unticks one item of today's standup and returns the saved item. */
export async function setStandupItemDone(input: ToggleStandupItemInput): Promise<StandupItem> {
  // FIXTURE: replace with `PATCH /standups/:id` (API_CONTRACT section 5; body TO CONFIRM).
  await wait(250);
  return { id: input.itemId, text: "", done: input.done };
}
