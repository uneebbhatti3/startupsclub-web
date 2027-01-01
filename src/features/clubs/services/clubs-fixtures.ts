import type {
  Club,
  ClubDetail,
  ClubMember,
  LeaderboardEntry,
  Season,
} from "@/features/clubs/types/clubs-types";

/**
 * Hard-coded season, clubs and members, imported only by `clubs-service.ts`. The member's own club
 * matches the dashboard and forum fixtures (rank 1, 18 members, 86.4), and its score is the average
 * of the members below. Every member, project and club is made up, and nobody is in two clubs.
 *
 * @packageDocumentation
 */

// FIXTURE: replaced by `GET /seasons/current`.
export const seasonFixture: Season = {
  number: 4,
  week: 4,
  weeks: 6,
  daysLeft: 15,
  progressPercent: 64,
  isJoinOpen: false,
};

type ClubSample = Club & { rank: number; score: number };

// FIXTURE: replaced by `GET /clubs`; ranks and scores by the leaderboard (no endpoint yet). In rank
// order, the member's own club first.
const clubSamples: ClubSample[] = [
  {
    id: "club-1",
    name: "Lahore Builders",
    description: "Founders and full-stack developers shipping SaaS products every day.",
    leader: { id: "member-3", name: "Bilal Raza" },
    memberCount: 18,
    maxMembers: 20,
    membership: "member",
    rank: 1,
    score: 86.4,
  },
  {
    id: "club-2",
    name: "Ship Daily",
    description: "Indie makers focused on shipping customer-facing updates every week.",
    leader: { id: "member-22", name: "Nadia Aslam" },
    memberCount: 19,
    maxMembers: 20,
    membership: null,
    rank: 2,
    score: 83.2,
  },
  {
    id: "club-3",
    name: "Night Owls",
    description: "Builders working on side projects and open-source tools after hours.",
    leader: { id: "member-23", name: "Kamran Yousaf" },
    memberCount: 15,
    maxMembers: 20,
    membership: null,
    rank: 3,
    score: 79.8,
  },
  {
    id: "club-4",
    name: "Karachi Indie",
    description: "Solo founders in Karachi growing small, profitable products.",
    leader: { id: "member-24", name: "Mehwish Baloch" },
    memberCount: 14,
    maxMembers: 20,
    membership: null,
    rank: 4,
    score: 74.5,
  },
  {
    id: "club-5",
    name: "Chai and Code",
    description: "Students and first-time founders turning class projects into real products.",
    leader: { id: "member-25", name: "Taimoor Shah" },
    memberCount: 20,
    maxMembers: 20,
    membership: null,
    rank: 5,
    score: 71.9,
  },
  {
    id: "club-6",
    name: "First Release",
    description: "For anyone getting a first version in front of users this season.",
    leader: { id: "member-26", name: "Rabia Anwar" },
    memberCount: 9,
    maxMembers: 20,
    membership: null,
    rank: 6,
    score: 68.3,
  },
];

export const clubsFixture: Club[] = clubSamples.map(
  ({ id, name, description, leader, memberCount, maxMembers, membership }) => ({
    id,
    name,
    description,
    leader,
    memberCount,
    maxMembers,
    membership,
  }),
);

// FIXTURE: no endpoint yet for the leaderboard (TO CONFIRM).
export const leaderboardFixture: LeaderboardEntry[] = clubSamples.map(
  ({ id, name, rank, memberCount, maxMembers, score }) => ({
    clubId: id,
    name,
    rank,
    memberCount,
    maxMembers,
    score,
  }),
);

// FIXTURE: replaced by `GET /clubs/:id`. The parts add up to the club's score.
export const clubScoreFixture: Pick<ClubDetail, "rank" | "score" | "scoreParts"> = {
  rank: 1,
  score: 86.4,
  scoreParts: [
    { key: "consistency", points: 36, maxPoints: 40 },
    { key: "completion", points: 21, maxPoints: 25 },
    { key: "shipping", points: 17, maxPoints: 20 },
    { key: "milestones", points: 8, maxPoints: 10 },
    { key: "support", points: 4.4, maxPoints: 5 },
  ],
};

type MemberSample = [
  id: string,
  name: string,
  project: string | null,
  hasPostedToday: boolean,
  streakDays: number,
  score: number,
];

// FIXTURE: replaced by `GET /clubs/:id/board`. Highest score first; 14 of the 18 have posted today.
const memberSamples: MemberSample[] = [
  ["member-3", "Bilal Raza", "KhattaKit", true, 24, 94],
  ["member-7", "Hira Nadeem", "MenuMate", true, 24, 93],
  ["member-8", "Usman Ghani", "FleetPing", true, 21, 92],
  ["member-2", "Ayesha Khan", "RentRoll", true, 19, 92],
  ["member-9", "Zainab Iqbal", "StitchBook", true, 22, 91],
  ["member-10", "Danish Mehmood", "QuickQueue", true, 16, 90],
  ["member-11", "Fatima Noor", "TutorTrack", true, 18, 90],
  ["member-12", "Ali Hassan Qureshi", "ParcelPoint", true, 14, 89],
  ["member-1", "John Doe", "InvoiceFlow", true, 12, 88],
  ["member-13", "Saad Farooqi", "ClinicDesk", false, 11, 87],
  ["member-14", "Maham Tahir", "GreenCart", true, 15, 87],
  ["member-15", "Haris Javed", "Logbook API", true, 10, 86],
  ["member-16", "Iqra Saleem", "EventNest", true, 9, 85],
  ["member-17", "Shahzaib Akram", "BillBuddy", true, 13, 84],
  ["member-18", "Noor ul Ain Fatima Chaudhry", "Neighbourhood Library Exchange", false, 7, 82],
  ["member-19", "Waleed Ahmad", "CodeCritic", true, 8, 79],
  ["member-20", "Anum Rafiq", null, false, 3, 75],
  ["member-21", "Hamza Sheikh", "Rastaa API", false, 5, 71],
];

export const clubMembersFixture: ClubMember[] = memberSamples.map(
  ([id, name, project, hasPostedToday, streakDays, score]) => ({
    id,
    name,
    project,
    isLeader: id === "member-3",
    isMe: id === "member-1",
    hasPostedToday,
    streakDays,
    score,
  }),
);
