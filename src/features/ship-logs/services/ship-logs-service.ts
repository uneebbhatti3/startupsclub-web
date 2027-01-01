import {
  confirmedShipLogFixture,
  sampleGithubLogin,
  shipLogsFixture,
  suggestionsFixture,
} from "@/features/ship-logs/services/ship-logs-fixtures";
import type {
  AcceptSuggestionInput,
  GithubConnection,
  ShipLog,
  ShipLogDetail,
  ShipLogSuggestion,
  UpdateShipLogInput,
} from "@/features/ship-logs/types/ship-logs-types";
import { ApiError } from "@/lib/api-error";

/**
 * Ship log calls. There is no ship log API yet, so every function is a fixture that waits briefly
 * and returns dummy data (docs/STATE_AND_DATA.md section 3). Each names the endpoint that replaces
 * it. Changes are kept in memory, so they last while the member moves between pages and are gone
 * after a refresh.
 *
 * @packageDocumentation
 */

// FIXTURE: stands in for the backend's stored data; delete it when the API exists.
const memory = {
  githubLogin: null as string | null,
  /** Ship logs confirmed or edited in this visit, oldest first. */
  saved: new Map<string, ShipLogDetail>(),
  /** Suggestions confirmed or dismissed in this visit. */
  handledSuggestions: new Set<string>(),
};

function wait(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Newest first, with this visit's changes. */
function currentShipLogs(): ShipLogDetail[] {
  const fixture = shipLogsFixture();
  const fixtureIds = new Set(fixture.map(({ id }) => id));
  const confirmed = [...memory.saved.values()].filter(({ id }) => !fixtureIds.has(id)).reverse();
  return [...confirmed, ...fixture.map((shipLog) => memory.saved.get(shipLog.id) ?? shipLog)];
}

function currentShipLog(id: string): ShipLogDetail {
  const shipLog = currentShipLogs().find((item) => item.id === id);
  if (!shipLog) {
    throw new ApiError({ status: 404, code: "SHIPLOG_NOT_FOUND", message: "Ship log not found" });
  }
  return shipLog;
}

export const shipLogsService = {
  /** Whether GitHub is connected, and to which account. */
  getGithubConnection: async (): Promise<GithubConnection> => {
    // FIXTURE: the contract has no endpoint for the connection status (TO CONFIRM).
    await wait();
    return { login: memory.githubLogin };
  },

  /** Connects the member's GitHub account. */
  connectGithub: async (): Promise<GithubConnection> => {
    // FIXTURE: replace with GitHub account linking through better-auth (TO CONFIRM).
    await wait();
    memory.githubLogin = sampleGithubLogin;
    return { login: memory.githubLogin };
  },

  /** The member's confirmed ship logs, newest first. */
  getAll: async (): Promise<ShipLog[]> => {
    // FIXTURE: replace with `GET /shiplogs` (body TO CONFIRM).
    await wait();
    return currentShipLogs();
  },

  /** One ship log with its commits. Rejects with a 404 if there is none. */
  getById: async (id: string): Promise<ShipLogDetail> => {
    // FIXTURE: replace with `GET /shiplogs/:id` (proposed, TO CONFIRM).
    await wait();
    return currentShipLog(id);
  },

  /** Changes the text of a ship log. Its repository, date and commits never change. */
  update: async ({ id, summary, description }: UpdateShipLogInput): Promise<ShipLogDetail> => {
    // FIXTURE: replace with `PATCH /shiplogs/:id`, body `{ summary, description }` (proposed,
    // TO CONFIRM).
    await wait();
    const shipLog = { ...currentShipLog(id), summary, description };
    memory.saved.set(id, shipLog);
    return shipLog;
  },

  /** Suggestions waiting for the member. */
  getSuggestions: async (): Promise<ShipLogSuggestion[]> => {
    // FIXTURE: replace with `GET /shiplogs/suggestions` (body TO CONFIRM).
    await wait();
    return suggestionsFixture().filter(({ id }) => !memory.handledSuggestions.has(id));
  },

  /** Turns a suggestion into a ship log, dated today. */
  accept: async ({ suggestionId, summary }: AcceptSuggestionInput): Promise<ShipLogDetail> => {
    // FIXTURE: replace with `POST /shiplogs/suggestions/:id/accept`, body `{ summary }`
    // (TO CONFIRM).
    await wait();
    const suggestion = suggestionsFixture().find(({ id }) => id === suggestionId);
    if (!suggestion) {
      throw new Error("Unknown ship log suggestion");
    }
    const shipLog = confirmedShipLogFixture(suggestion, summary);
    memory.saved.set(shipLog.id, shipLog);
    memory.handledSuggestions.add(suggestionId);
    return shipLog;
  },

  /** Removes a suggestion without recording it. */
  dismiss: async (suggestionId: string): Promise<void> => {
    // FIXTURE: replace with `POST /shiplogs/suggestions/:id/dismiss`.
    await wait();
    memory.handledSuggestions.add(suggestionId);
  },
};
