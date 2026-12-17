// sl: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { sl as auth } from "./auth";
import { sl as calls } from "./calls";
import { sl as chats } from "./chats";
import { sl as common } from "./common";
import { sl as errors } from "./errors";
import { sl as groupCall } from "./group-call";
import { sl as groups } from "./groups";
import { sl as history } from "./history";
import { sl as info } from "./info";
import { sl as media } from "./media";
import { sl as meet } from "./meet";
import { sl as notices } from "./notices";
import { sl as settings } from "./settings";
import { sl as setup } from "./setup";
import { sl as status } from "./status";
import { sl as assistant } from "./assistant";
import { sl as thread } from "./thread";
import { sl as channels } from "./channels";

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
