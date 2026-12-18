// ar: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ar as auth } from "./auth";
import { ar as calls } from "./calls";
import { ar as chats } from "./chats";
import { ar as channels } from "./channels";
import { ar as common } from "./common";
import { ar as errors } from "./errors";
import { ar as groupCall } from "./group-call";
import { ar as groups } from "./groups";
import { ar as history } from "./history";
import { ar as info } from "./info";
import { ar as media } from "./media";
import { ar as meet } from "./meet";
import { ar as notices } from "./notices";
import { ar as settings } from "./settings";
import { ar as setup } from "./setup";
import { ar as status } from "./status";
import { ar as assistant } from "./assistant";
import { ar as thread } from "./thread";

const dictionary = {
  assistant,
  auth,
  calls,
  channels,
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
