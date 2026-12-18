// ur: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ur as auth } from "./auth";
import { ur as calls } from "./calls";
import { ur as chats } from "./chats";
import { ur as common } from "./common";
import { ur as errors } from "./errors";
import { ur as groupCall } from "./group-call";
import { ur as groups } from "./groups";
import { ur as history } from "./history";
import { ur as info } from "./info";
import { ur as media } from "./media";
import { ur as meet } from "./meet";
import { ur as notices } from "./notices";
import { ur as settings } from "./settings";
import { ur as setup } from "./setup";
import { ur as status } from "./status";
import { ur as assistant } from "./assistant";
import { ur as thread } from "./thread";
import { ur as channels } from "./channels";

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
