import type {
  AttachedShipLog,
  Channel,
  ComposerInfo,
  ForumMember,
  ForumOverview,
  Message,
  Post,
  ReactionKind,
  Reply,
} from "@/features/forum/types/forum-types";

/**
 * Hard-coded forum data, imported only by `forum-service.ts`. Times are counted back from the
 * moment the page loads, so "4m ago" is always right. Every member, product and club is made up.
 *
 * @packageDocumentation
 */

const lahoreBuilders = { id: "club-1", name: "Lahore Builders" };
const shipDaily = { id: "club-2", name: "Ship Daily" };
const nightOwls = { id: "club-3", name: "Night Owls" };

// FIXTURE: the signed-in sample member, replaced by the author the API returns.
export const currentMember: ForumMember = {
  id: "member-1",
  name: "John Doe",
  role: "Developer at InvoiceFlow",
  club: lahoreBuilders,
  isClubLeader: false,
};

const ayesha: ForumMember = {
  id: "member-2",
  name: "Ayesha Khan",
  role: "Founder at RentRoll",
  club: lahoreBuilders,
  isClubLeader: false,
};
const bilal: ForumMember = {
  id: "member-3",
  name: "Bilal Raza",
  role: "Founder at KhattaKit",
  club: lahoreBuilders,
  isClubLeader: true,
};
const sara: ForumMember = {
  id: "member-4",
  name: "Sara Malik",
  role: "Founder at TallySync",
  club: shipDaily,
  isClubLeader: false,
};
const omar: ForumMember = {
  id: "member-5",
  name: "Omar Tariq",
  role: "Developer",
  club: nightOwls,
  isClubLeader: false,
};
const mariam: ForumMember = {
  id: "member-6",
  name: "Mariam Abdul Rehman Siddiqui",
  role: "Product designer and co-founder at ClinicQueue",
  club: null,
  isClubLeader: false,
};

// FIXTURE: no endpoint yet for the season week and online count on this page (TO CONFIRM).
export const forumOverviewFixture: ForumOverview = {
  season: 4,
  week: 4,
  totalWeeks: 6,
  onlineCount: 24,
  clubId: lahoreBuilders.id,
};

// FIXTURE: the ship logs are replaced by `GET /shiplogs`; no endpoint yet for the AI post count.
export const composerInfoFixture: ComposerInfo = {
  shipLogs: [
    {
      id: "ship-log-2",
      summary: "Deployed the tax-rate calculator",
      repository: "invoiceflow-app",
    },
    {
      id: "ship-log-4",
      summary: "Added a currency toggle to invoices",
      repository: "invoiceflow-app",
    },
    {
      id: "ship-log-6",
      summary: "Added team accounts for agencies",
      repository: "invoiceflow-app",
    },
    {
      id: "ship-log-9",
      summary: "Cut the landing page load time in half",
      repository: "invoiceflow-site",
    },
    {
      id: "ship-log-13",
      summary:
        "Moved every customer from the old billing plan to the new one without downtime or a single support request",
      repository: "invoiceflow-billing-service",
    },
  ],
  aiPostsLeft: 3,
  aiPostsLimit: 5,
};

// FIXTURE: no endpoint yet for channels (TO CONFIRM).
export const channelsFixture: Channel[] = [
  {
    id: "channel-1",
    name: "general",
    description: "Daily progress, quick questions, and founder feedback",
    memberCount: 186,
    activeCount: 14,
    isPrivate: false,
    hasUnread: false,
  },
  {
    id: "channel-2",
    name: "ship-logs",
    description: "Share what you shipped and see what others are building",
    memberCount: 142,
    activeCount: 9,
    isPrivate: false,
    hasUnread: true,
  },
  {
    id: "channel-3",
    name: "payments-and-ops",
    description: "Gateways, invoices, taxes and running the business",
    memberCount: 97,
    activeCount: 6,
    isPrivate: false,
    hasUnread: false,
  },
  {
    id: "channel-4",
    name: "collaborators",
    description: "Find someone to build with",
    memberCount: 64,
    activeCount: 3,
    isPrivate: false,
    hasUnread: false,
  },
  {
    id: "channel-5",
    name: "lahore-builders",
    description: "Only for members of Lahore Builders",
    memberCount: 18,
    activeCount: 5,
    isPrivate: true,
    hasUnread: false,
  },
];

const MINUTE = 60_000;
const HOUR = 60;

type MessageDetails = {
  shipLog?: AttachedShipLog;
  reactions?: Partial<Record<ReactionKind, number>>;
  replies?: Reply[];
};

/** Everything that has a time. `now` is when the page loaded. */
export function forumTimelineFixture(now: Date): {
  messages: Record<string, Message[]>;
  posts: Post[];
} {
  let nextId = 0;
  function reply(author: ForumMember, minutesAgo: number, text: string): Reply {
    nextId += 1;
    return {
      id: `entry-${nextId}`,
      author,
      text,
      createdAt: new Date(now.getTime() - minutesAgo * MINUTE).toISOString(),
    };
  }
  function message(
    author: ForumMember,
    minutesAgo: number,
    text: string,
    { shipLog, reactions, replies }: MessageDetails = {},
  ): Message {
    return {
      ...reply(author, minutesAgo, text),
      shipLog: shipLog ?? null,
      reactions: [
        { kind: "rocket", count: reactions?.rocket ?? 0, isMine: false },
        { kind: "eye", count: reactions?.eye ?? 0, isMine: false },
      ],
      replies: replies ?? [],
    };
  }

  return {
    // FIXTURE: no endpoint yet for channel messages and replies (TO CONFIRM). Oldest first.
    messages: {
      "channel-1": [
        message(
          ayesha,
          26,
          "Launching RentRoll next week, has anyone paired `PayFast` for local PKR bank transfers with `Lemon Squeezy` for USD?",
          { reactions: { rocket: 4, eye: 2 } },
        ),
        message(
          bilal,
          20,
          "Yes! We run PayFast for Gulberg retail shops and Paddle for overseas accounts. I'll drop our webhook verification snippet in #payments-and-ops right after standup.",
          {
            replies: [
              reply(ayesha, 17, "That would save me a day, thank you!"),
              reply(omar, 9, "Does Paddle handle the tax invoices for you as well?"),
              reply(bilal, 4, "It does for overseas sales. Local ones we still send ourselves."),
            ],
          },
        ),
        message(
          sara,
          13,
          "Just confirmed my 5th ship log of the week. Looking for a Postgres + Next.js builder for a 2-day sprint on TallySync exports. DM if free this weekend.",
        ),
      ],
      "channel-2": [
        message(omar, 27 * HOUR, "Dark mode is finally live. It took three tries.", {
          reactions: { rocket: 7 },
        }),
        message(bilal, 2 * HOUR, "Receipts now reach the shop owner before the customer leaves.", {
          shipLog: {
            id: "ship-log-bilal-1",
            summary: "WhatsApp receipt sync v1.4",
            repository: "khattakit-core",
          },
          reactions: { rocket: 11, eye: 3 },
          replies: [reply(mariam, 95, "How do you handle shops with a weak connection?")],
        }),
        message(
          sara,
          35,
          "Excel exports went from 40 seconds to 3. Next stop: scheduled exports.",
          {
            shipLog: {
              id: "ship-log-sara-1",
              summary: "Streamed large exports instead of building them in memory",
              repository: "tallysync-exports",
            },
            reactions: { rocket: 2 },
          },
        ),
      ],
      "channel-3": [
        message(mariam, 50 * HOUR, "Which bank has the least painful business account setup?"),
        message(
          bilal,
          49 * HOUR,
          "All of them take about two weeks. Bring your tax registration, two references and patience.",
          { reactions: { eye: 5 } },
        ),
        message(omar, 30 * HOUR, "Is anyone charging in USD from a local company?"),
        message(
          ayesha,
          29 * HOUR,
          "Through `Lemon Squeezy`. They are the merchant of record, so they deal with the foreign taxes and we get one payout a month.",
          { reactions: { rocket: 3, eye: 1 } },
        ),
        message(sara, 26 * HOUR, "Same here. Payouts take around five working days to arrive."),
        message(
          mariam,
          5 * HOUR,
          "Reminder that quarterly filings are due at the end of the month.",
          { reactions: { eye: 8 } },
        ),
        message(
          omar,
          3 * HOUR,
          "My webhook keeps firing twice. I store the event id and skip it with `INSERT ... ON CONFLICT DO NOTHING`. Is that enough?",
          {
            replies: [
              reply(bilal, 2.5 * HOUR, "Yes, as long as it runs in the same transaction."),
              reply(omar, 2 * HOUR, "It does now. Thanks!"),
            ],
          },
        ),
        message(
          bilal,
          8,
          "As promised in #general: compare the signature with `crypto.timingSafeEqual` on the raw body, before you parse any JSON.",
          { reactions: { rocket: 6, eye: 2 } },
        ),
      ],
      "channel-4": [],
      "channel-5": [
        message(
          bilal,
          22 * HOUR,
          "We are second on the leaderboard this week. Two more standups today and we take first.",
          { reactions: { rocket: 9 } },
        ),
        message(currentMember, 21 * HOUR, "Mine is posted. Who is still missing?"),
        message(ayesha, 20 * HOUR, "Done as well, sorry for the wait!"),
      ],
    },
    // FIXTURE: replaced by `GET /posts`. Newest first.
    posts: [
      {
        ...reply(
          bilal,
          3 * HOUR,
          "Day 24 of showing up daily. KhattaKit just crossed 40 active retail shops in Gulberg using our WhatsApp receipt sync. Small daily standups beat big weekend sprints every time.",
        ),
        shipLog: {
          id: "ship-log-bilal-1",
          summary: "WhatsApp receipt sync v1.4",
          repository: "khattakit-core",
        },
        isCrossPosted: true,
        hasWatermark: true,
        likeCount: 18,
        isLiked: false,
        comments: [
          reply(ayesha, 170, "40 shops! I remember when it was two."),
          reply(sara, 150, "Would love to read how you got the first ten."),
          reply(bilal, 140, "Walking in and asking, mostly. I will write it up."),
          reply(omar, 90, "Please do."),
          reply(mariam, 30, "Congratulations to the whole team."),
        ],
      },
      {
        ...reply(
          mariam,
          28 * HOUR,
          "We removed four fields from our sign-up form this week.\n\nNobody has asked where they went. Before you add a field, write down the decision it will change. If there is none, leave it out.",
        ),
        shipLog: null,
        isCrossPosted: false,
        hasWatermark: false,
        likeCount: 6,
        isLiked: true,
        comments: [reply(ayesha, 26 * HOUR, "Stealing this rule.")],
      },
      {
        ...reply(omar, 75 * HOUR, "First paying customer. That is the post."),
        shipLog: null,
        isCrossPosted: true,
        hasWatermark: true,
        likeCount: 41,
        isLiked: false,
        comments: [],
      },
    ],
  };
}
