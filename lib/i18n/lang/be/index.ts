// be: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { be as auth } from "./auth";
import { be as calls } from "./calls";
import { be as chats } from "./chats";
import { be as common } from "./common";
import { be as errors } from "./errors";
import { be as groupCall } from "./group-call";
import { be as groups } from "./groups";
import { be as history } from "./history";
import { be as info } from "./info";
import { be as media } from "./media";
import { be as meet } from "./meet";
import { be as notices } from "./notices";
import { be as settings } from "./settings";
import { be as setup } from "./setup";
import { be as status } from "./status";
import { be as assistant } from "./assistant";
import { be as thread } from "./thread";
import { be as channels } from "./channels";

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
