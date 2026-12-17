// ky: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ky as auth } from "./auth";
import { ky as calls } from "./calls";
import { ky as chats } from "./chats";
import { ky as common } from "./common";
import { ky as errors } from "./errors";
import { ky as groupCall } from "./group-call";
import { ky as groups } from "./groups";
import { ky as history } from "./history";
import { ky as info } from "./info";
import { ky as media } from "./media";
import { ky as meet } from "./meet";
import { ky as notices } from "./notices";
import { ky as settings } from "./settings";
import { ky as setup } from "./setup";
import { ky as status } from "./status";
import { ky as assistant } from "./assistant";
import { ky as thread } from "./thread";
import { ky as channels } from "./channels";

const dictionary = {
  assistant,
  channels,
  auth,
  calls,
  chats,
  common,
  errors,
  "group-call": groupCall,
  groups,
  history,
  info,
  media,
  meet,
  notices,
  settings,
  setup,
  status,
  thread,
};

export default dictionary;
