import { withLike, withReaction } from "@/features/forum/lib/forum-content";
import {
  channelsFixture,
  composerInfoFixture,
  currentMember,
  forumOverviewFixture,
  forumTimelineFixture,
} from "@/features/forum/services/forum-fixtures";
import type {
  AddCommentInput,
  AttachedShipLog,
  Channel,
  ComposerInfo,
  ForumOverview,
  LikePostInput,
  Message,
  Post,
  PostComment,
  PublishPostInput,
  ReactInput,
  Reply,
  SendMessageInput,
  SendReplyInput,
} from "@/features/forum/types/forum-types";

/**
 * Forum calls. There is no forum API yet, so every function is a fixture that waits briefly and
 * returns dummy data (docs/STATE_AND_DATA.md section 3). Each names the endpoint that replaces it.
 * Changes are kept in memory, so they last while the member moves between pages and are gone after
 * a refresh. Nothing is sent to LinkedIn.
 *
 * @packageDocumentation
 */

// FIXTURE: stands in for the backend's stored data; delete it when the API exists. Filled on the
// first call, so the times are relative to when the member opened the page.
let stored: { channels: Channel[]; messages: Record<string, Message[]>; posts: Post[] } | null =
  null;

function memory() {
  stored ??= { channels: channelsFixture, ...forumTimelineFixture(new Date()) };
  return stored;
}

function wait(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function newEntry(text: string): Reply {
  return {
    id: `entry-${crypto.randomUUID()}`,
    author: currentMember,
    text,
    createdAt: new Date().toISOString(),
  };
}

function findShipLog(id: string | null): AttachedShipLog | null {
  return composerInfoFixture.shipLogs.find((shipLog) => shipLog.id === id) ?? null;
}

function updateMessage(channelId: string, id: string, update: (message: Message) => Message) {
  const { messages } = memory();
  messages[channelId] = (messages[channelId] ?? []).map((message) =>
    message.id === id ? update(message) : message,
  );
}

function updatePost(id: string, update: (post: Post) => Post) {
  memory().posts = memory().posts.map((post) => (post.id === id ? update(post) : post));
}

export const forumService = {
  /** The season week, how many members are online, and the member's club. */
  getOverview: async (): Promise<ForumOverview> => {
    // FIXTURE: no endpoint yet (TO CONFIRM).
    await wait();
    return forumOverviewFixture;
  },

  /** The public channels and the member's own club channel. */
  getChannels: async (): Promise<Channel[]> => {
    // FIXTURE: no endpoint yet (TO CONFIRM).
    await wait();
    return memory().channels;
  },

  /** Records that the member has seen a channel's messages. */
  markChannelRead: async (channelId: string): Promise<void> => {
    // FIXTURE: no endpoint yet (TO CONFIRM).
    await wait();
    memory().channels = memory().channels.map((channel) =>
      channel.id === channelId ? { ...channel, hasUnread: false } : channel,
    );
  },

  /** A channel's messages with their replies, oldest first. */
  getMessages: async (channelId: string): Promise<Message[]> => {
    // FIXTURE: no endpoint yet (TO CONFIRM).
    await wait();
    return memory().messages[channelId] ?? [];
  },

  sendMessage: async ({ channelId, text, shipLogId }: SendMessageInput): Promise<Message> => {
    // FIXTURE: no endpoint yet (TO CONFIRM).
    await wait();
    const message: Message = {
      ...newEntry(text),
      shipLog: findShipLog(shipLogId),
      reactions: [
        { kind: "rocket", count: 0, isMine: false },
        { kind: "eye", count: 0, isMine: false },
      ],
      replies: [],
    };
    const { messages } = memory();
    messages[channelId] = [...(messages[channelId] ?? []), message];
    return message;
  },

  sendReply: async ({ channelId, messageId, text }: SendReplyInput): Promise<Reply> => {
    // FIXTURE: no endpoint yet (TO CONFIRM).
    await wait();
    const reply = newEntry(text);
    updateMessage(channelId, messageId, (message) => ({
      ...message,
      replies: [...message.replies, reply],
    }));
    return reply;
  },

  /** Adds or removes the member's reaction to a message. */
  react: async ({ channelId, messageId, kind, isMine }: ReactInput): Promise<void> => {
    // FIXTURE: no endpoint yet for reactions to messages (TO CONFIRM).
    await wait();
    updateMessage(channelId, messageId, (message) => withReaction(message, kind, isMine));
  },

  /** The feed, newest first. */
  getPosts: async (): Promise<Post[]> => {
    // FIXTURE: replace with `GET /posts` (body TO CONFIRM).
    await wait();
    return memory().posts;
  },

  /** What the member can attach, and how many AI posts are left. */
  getComposerInfo: async (): Promise<ComposerInfo> => {
    // FIXTURE: replace the ship logs with `GET /shiplogs`; no endpoint yet for the AI post count.
    await wait();
    return composerInfoFixture;
  },

  /** Returns `null` when the post went only to LinkedIn, so it is not in the feed. */
  publishPost: async ({ text, shipLogId, targets }: PublishPostInput): Promise<Post | null> => {
    // FIXTURE: replace with `POST /posts` (body TO CONFIRM). Publishing to LinkedIn has no
    // endpoint yet for this page; section 28 of the contract uses drafts.
    await wait();
    if (!targets.includes("startupsclub")) {
      return null;
    }
    const post: Post = {
      ...newEntry(text),
      shipLog: findShipLog(shipLogId),
      isCrossPosted: targets.includes("linkedin"),
      hasWatermark: true,
      likeCount: 0,
      isLiked: false,
      comments: [],
    };
    memory().posts = [post, ...memory().posts];
    return post;
  },

  /** Adds or removes the member's like. */
  likePost: async ({ postId, isLiked }: LikePostInput): Promise<void> => {
    // FIXTURE: replace with `POST /reactions` (body TO CONFIRM).
    await wait();
    updatePost(postId, (post) => withLike(post, isLiked));
  },

  addComment: async ({ postId, text }: AddCommentInput): Promise<PostComment> => {
    // FIXTURE: replace with `POST /comments` (body TO CONFIRM).
    await wait();
    const comment = newEntry(text);
    updatePost(postId, (post) => ({ ...post, comments: [...post.comments, comment] }));
    return comment;
  },
};
