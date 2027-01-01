/**
 * Shapes for the Forum page. TO CONFIRM: the backend has not published the bodies of `GET /posts`,
 * `POST /posts`, `POST /comments` and `POST /reactions`, and the contract has no endpoints for
 * channels, messages and replies, so all of these are the frontend's proposal.
 *
 * @packageDocumentation
 */

export type ForumClub = { id: string; name: string };

export type ForumMember = {
  id: string;
  name: string;
  /** For example "Founder at KhattaKit". */
  role: string;
  /** `null` without a club. */
  club: ForumClub | null;
  /** Leads the club above. */
  isClubLeader: boolean;
};

export type AttachedShipLog = {
  id: string;
  summary: string;
  repository: string;
};

/** What the page header shows. */
export type ForumOverview = {
  season: number;
  week: number;
  totalWeeks: number;
  onlineCount: number;
  /** The signed-in member's own club, which decides how club badges look. */
  clubId: string | null;
};

export type Channel = {
  id: string;
  /** Without the "#", for example `payments-and-ops`. */
  name: string;
  description: string;
  memberCount: number;
  activeCount: number;
  /** The member's own club channel. */
  isPrivate: boolean;
  hasUnread: boolean;
};

export type ReactionKind = "rocket" | "eye";

export type Reaction = {
  kind: ReactionKind;
  count: number;
  isMine: boolean;
};

/** A reply to a message, or a comment on a post. */
export type Reply = {
  id: string;
  author: ForumMember;
  text: string;
  /** ISO timestamp. */
  createdAt: string;
};

export type Message = Reply & {
  shipLog: AttachedShipLog | null;
  reactions: Reaction[];
  /** Oldest first. */
  replies: Reply[];
};

export type PostComment = Reply;

export type PostTarget = "startupsclub" | "linkedin";

export type Post = {
  id: string;
  author: ForumMember;
  text: string;
  /** ISO timestamp. */
  createdAt: string;
  shipLog: AttachedShipLog | null;
  /** Also published to LinkedIn. */
  isCrossPosted: boolean;
  /** "Via StartupsClub", on posts from the Free plan. */
  hasWatermark: boolean;
  likeCount: number;
  isLiked: boolean;
  /** Oldest first. */
  comments: PostComment[];
};

/** What the member can use while writing. */
export type ComposerInfo = {
  shipLogs: AttachedShipLog[];
  aiPostsLeft: number;
  aiPostsLimit: number;
};

export type SendMessageInput = {
  channelId: string;
  text: string;
  shipLogId: string | null;
};

export type SendReplyInput = {
  channelId: string;
  messageId: string;
  text: string;
};

export type ReactInput = {
  channelId: string;
  messageId: string;
  kind: ReactionKind;
  isMine: boolean;
};

export type PublishPostInput = {
  text: string;
  shipLogId: string | null;
  targets: PostTarget[];
};

export type LikePostInput = { postId: string; isLiked: boolean };

export type AddCommentInput = { postId: string; text: string };
