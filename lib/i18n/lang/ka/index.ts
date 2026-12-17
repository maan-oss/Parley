// ka: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ka as auth } from "./auth";
import { ka as calls } from "./calls";
import { ka as chats } from "./chats";
import { ka as common } from "./common";
import { ka as errors } from "./errors";
import { ka as groupCall } from "./group-call";
import { ka as groups } from "./groups";
import { ka as history } from "./history";
import { ka as info } from "./info";
import { ka as media } from "./media";
import { ka as meet } from "./meet";
import { ka as notices } from "./notices";
import { ka as settings } from "./settings";
import { ka as setup } from "./setup";
import { ka as status } from "./status";
import { ka as assistant } from "./assistant";
import { ka as thread } from "./thread";
import { ka as channels } from "./channels";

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
