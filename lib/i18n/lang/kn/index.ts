// kn: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { kn as auth } from "./auth";
import { kn as calls } from "./calls";
import { kn as chats } from "./chats";
import { kn as common } from "./common";
import { kn as errors } from "./errors";
import { kn as groupCall } from "./group-call";
import { kn as groups } from "./groups";
import { kn as history } from "./history";
import { kn as info } from "./info";
import { kn as media } from "./media";
import { kn as meet } from "./meet";
import { kn as notices } from "./notices";
import { kn as settings } from "./settings";
import { kn as setup } from "./setup";
import { kn as status } from "./status";
import { kn as assistant } from "./assistant";
import { kn as thread } from "./thread";
import { kn as channels } from "./channels";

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
