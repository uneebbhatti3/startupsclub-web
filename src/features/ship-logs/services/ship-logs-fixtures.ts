import { daysBefore, toDateKey } from "@/features/ship-logs/lib/ship-logs-content";
import type {
  ShipLogCommit,
  ShipLogDetail,
  ShipLogSuggestion,
} from "@/features/ship-logs/types/ship-logs-types";

/**
 * Hard-coded ship logs and suggestions, imported only by `ship-logs-service.ts`. Days are relative
 * to today, and the totals match the dashboard's fixture (9 confirmed, 2 waiting). The GitHub
 * links are made up.
 *
 * @packageDocumentation
 */

// FIXTURE: the account that "Connect GitHub" connects, until account linking exists (TO CONFIRM).
export const sampleGithubLogin = "johndoe";

// FIXTURE: replaced by the club that comes with `GET /shiplogs/:id`.
const club = { id: "club-1", name: "Lahore Builders", memberCount: 18 };

type PastLog = {
  daysAgo: number;
  summary: string;
  repository: string;
  description?: string;
  commits: string[];
  /** Left out on some, so the page's "no standup" layout is used too. */
  hasStandup?: boolean;
};

// FIXTURE: replaced by `GET /shiplogs` and `GET /shiplogs/:id`.
const pastLogs: PastLog[] = [
  {
    daysAgo: 2,
    summary: "Deployed the tax-rate calculator",
    repository: "invoiceflow-app",
    description:
      "Added automated tax calculation for service invoices, fixed payment webhook verification, and cleaned up the invoice PDF export routes.",
    commits: [
      "feat: add tax-rate calculator",
      "fix: verify payment webhook signature",
      "chore: tidy PDF invoice export route handlers",
    ],
    hasStandup: true,
  },
  {
    daysAgo: 4,
    summary: "Added a currency toggle to invoices",
    repository: "invoiceflow-app",
    description: "Members can switch an invoice between two currencies before sending it.",
    commits: ["feat: currency toggle on invoices", "test: currency rounding"],
    hasStandup: true,
  },
  {
    daysAgo: 6,
    summary: "Added team accounts for agencies",
    repository: "invoiceflow-app",
    commits: ["feat: team accounts"],
  },
  {
    daysAgo: 9,
    summary: "Cut the landing page load time in half",
    repository: "invoiceflow-site",
    commits: ["perf: lazy-load the demo video", "perf: compress hero images"],
    hasStandup: true,
  },
  {
    daysAgo: 13,
    summary:
      "Moved every customer from the old billing plan to the new one without downtime or a single support request",
    repository: "invoiceflow-billing-service",
    commits: [
      "feat: migrate subscriptions in batches with a dry run, a resume point and a full audit trail",
      "fix: retry failed batches",
    ],
    hasStandup: true,
  },
  {
    daysAgo: 17,
    summary: "Built the customer feedback form",
    repository: "invoiceflow-site",
    commits: ["feat: feedback form"],
  },
  {
    daysAgo: 22,
    summary: "Added CSV export",
    repository: "invoiceflow-app",
    commits: ["feat: csv export"],
  },
  {
    daysAgo: 28,
    summary: "Set up error alerts",
    repository: "invoiceflow-app",
    commits: ["chore: error alerts"],
  },
  {
    daysAgo: 35,
    summary: "Published the API guide",
    repository: "invoiceflow-docs",
    commits: ["docs: api guide"],
  },
];

/** Forty hexadecimal characters that are always the same for the same text. */
function fakeSha(text: string): string {
  let hash = 7;
  let sha = "";
  while (sha.length < 40) {
    for (const character of text) {
      hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0;
    }
    sha += hash.toString(16).padStart(8, "0");
  }
  return sha;
}

function repositoryUrl(repository: string): string {
  return `https://github.com/${sampleGithubLogin}/${repository}`;
}

/** Newest first, 73 minutes apart. */
function commitsFixture(repository: string, messages: string[], latest: Date): ShipLogCommit[] {
  return messages.map((message, index) => {
    const sha = fakeSha(`${repository} ${message}`);
    return {
      sha,
      message,
      author: sampleGithubLogin,
      committedAt: new Date(latest.getTime() - index * 73 * 60_000).toISOString(),
      url: `${repositoryUrl(repository)}/commit/${sha}`,
    };
  });
}

/** Season weeks count back from week 4, as on the dashboard. Older ship logs have no score. */
function scoreFixture(daysAgo: number): ShipLogDetail["score"] {
  const week = 4 - Math.floor(daysAgo / 7);
  return week > 0
    ? { points: 5, text: `Counted toward your Season 4 Week ${week} Shipping score (18 / 20).` }
    : null;
}

/** The member's confirmed ship logs, newest first. */
export function shipLogsFixture(today: Date = new Date()): ShipLogDetail[] {
  return pastLogs.map(({ daysAgo, summary, repository, description, commits, hasStandup }) => {
    const day = daysBefore(today, daysAgo);
    const at = (hours: number, minutes: number) =>
      new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes);
    return {
      id: `ship-log-${daysAgo}`,
      summary,
      repository,
      source: "github",
      date: toDateKey(day),
      description: description ?? null,
      repositoryFullName: `${sampleGithubLogin}/${repository}`,
      githubUrl: repositoryUrl(repository),
      confirmedAt: at(16, 42).toISOString(),
      commits: commitsFixture(repository, commits, at(16, 18)),
      score: scoreFixture(daysAgo),
      standup: hasStandup ? { date: toDateKey(day), goalsDone: 4, goalsTotal: 4 } : null,
      club,
    };
  });
}

/** What confirming a suggestion creates. It has no score or standup yet. */
export function confirmedShipLogFixture(
  suggestion: ShipLogSuggestion,
  summary: string,
  now: Date = new Date(),
): ShipLogDetail {
  const { repository } = suggestion;
  const daysAgo = suggestion.date === toDateKey(now) ? 0 : 1;
  const latestCommit = new Date(now.getTime() - (daysAgo * 24 * 60 + 24) * 60_000);
  return {
    id: `ship-log-${crypto.randomUUID()}`,
    summary,
    repository,
    source: "github",
    date: toDateKey(now),
    description: null,
    repositoryFullName: `${sampleGithubLogin}/${repository}`,
    githubUrl: repositoryUrl(repository),
    confirmedAt: now.toISOString(),
    commits: commitsFixture(repository, suggestion.commitMessages, latestCommit),
    score: null,
    standup: null,
    club,
  };
}

/** The suggestions waiting for the member, newest first. */
export function suggestionsFixture(today: Date = new Date()): ShipLogSuggestion[] {
  // FIXTURE: replaced by `GET /shiplogs/suggestions`.
  return [
    {
      id: "suggestion-1",
      summary: "Shipped invoice PDF export and a payment webhook fix",
      repository: "invoiceflow-app",
      date: toDateKey(today),
      commitMessages: [
        "feat: invoice pdf generator",
        "fix: webhook signature check",
        "chore: clean up routes",
      ],
    },
    {
      id: "suggestion-2",
      summary: "Fixed the email verification redirect loop",
      repository: "invoiceflow-app",
      date: toDateKey(daysBefore(today, 1)),
      commitMessages: ["fix: callback url on verify", "test: auth redirect spec"],
    },
  ];
}
