/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as crons from "../crons.js";
import type * as draft from "../draft.js";
import type * as inbound from "../inbound.js";
import type * as intake from "../intake.js";
import type * as lib_conversation from "../lib/conversation.js";
import type * as lib_draft from "../lib/draft.js";
import type * as lib_fn from "../lib/fn.js";
import type * as lib_keys from "../lib/keys.js";
import type * as lib_recap from "../lib/recap.js";
import type * as lib_room from "../lib/room.js";
import type * as lib_site from "../lib/site.js";
import type * as lib_tavus from "../lib/tavus.js";
import type * as memory from "../memory.js";
import type * as meetings from "../meetings.js";
import type * as room from "../room.js";
import type * as sms from "../sms.js";
import type * as voice from "../voice.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  crons: typeof crons;
  draft: typeof draft;
  inbound: typeof inbound;
  intake: typeof intake;
  "lib/conversation": typeof lib_conversation;
  "lib/draft": typeof lib_draft;
  "lib/fn": typeof lib_fn;
  "lib/keys": typeof lib_keys;
  "lib/recap": typeof lib_recap;
  "lib/room": typeof lib_room;
  "lib/site": typeof lib_site;
  "lib/tavus": typeof lib_tavus;
  memory: typeof memory;
  meetings: typeof meetings;
  room: typeof room;
  sms: typeof sms;
  voice: typeof voice;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
