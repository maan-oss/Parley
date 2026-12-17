// pl: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { pl as auth } from "./auth";
import { pl as calls } from "./calls";
import { pl as chats } from "./chats";
import { pl as common } from "./common";
import { pl as errors } from "./errors";
import { pl as groupCall } from "./group-call";
import { pl as groups } from "./groups";
import { pl as history } from "./history";
import { pl as info } from "./info";
import { pl as media } from "./media";
import { pl as meet } from "./meet";
import { pl as notices } from "./notices";
import { pl as settings } from "./settings";
import { pl as setup } from "./setup";
import { pl as status } from "./status";
import { pl as assistant } from "./assistant";
import { pl as thread } from "./thread";
import { pl as channels } from "./channels";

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
