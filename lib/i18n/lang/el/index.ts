// el: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { el as auth } from "./auth";
import { el as calls } from "./calls";
import { el as chats } from "./chats";
import { el as common } from "./common";
import { el as errors } from "./errors";
import { el as groupCall } from "./group-call";
import { el as groups } from "./groups";
import { el as history } from "./history";
import { el as info } from "./info";
import { el as media } from "./media";
import { el as meet } from "./meet";
import { el as notices } from "./notices";
import { el as settings } from "./settings";
import { el as setup } from "./setup";
import { el as status } from "./status";
import { el as assistant } from "./assistant";
import { el as thread } from "./thread";
import { el as channels } from "./channels";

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
