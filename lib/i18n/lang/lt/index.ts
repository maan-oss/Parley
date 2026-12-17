// lt: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { lt as auth } from "./auth";
import { lt as calls } from "./calls";
import { lt as chats } from "./chats";
import { lt as common } from "./common";
import { lt as errors } from "./errors";
import { lt as groupCall } from "./group-call";
import { lt as groups } from "./groups";
import { lt as history } from "./history";
import { lt as info } from "./info";
import { lt as media } from "./media";
import { lt as meet } from "./meet";
import { lt as notices } from "./notices";
import { lt as settings } from "./settings";
import { lt as setup } from "./setup";
import { lt as status } from "./status";
import { lt as assistant } from "./assistant";
import { lt as thread } from "./thread";
import { lt as channels } from "./channels";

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
