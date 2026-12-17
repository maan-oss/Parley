// tr: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { tr as auth } from "./auth";
import { tr as calls } from "./calls";
import { tr as chats } from "./chats";
import { tr as common } from "./common";
import { tr as errors } from "./errors";
import { tr as groupCall } from "./group-call";
import { tr as groups } from "./groups";
import { tr as history } from "./history";
import { tr as info } from "./info";
import { tr as media } from "./media";
import { tr as meet } from "./meet";
import { tr as notices } from "./notices";
import { tr as settings } from "./settings";
import { tr as setup } from "./setup";
import { tr as status } from "./status";
import { tr as assistant } from "./assistant";
import { tr as thread } from "./thread";
import { tr as channels } from "./channels";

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
