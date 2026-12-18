// mr: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { mr as auth } from "./auth";
import { mr as calls } from "./calls";
import { mr as chats } from "./chats";
import { mr as common } from "./common";
import { mr as errors } from "./errors";
import { mr as groupCall } from "./group-call";
import { mr as groups } from "./groups";
import { mr as history } from "./history";
import { mr as info } from "./info";
import { mr as media } from "./media";
import { mr as meet } from "./meet";
import { mr as notices } from "./notices";
import { mr as settings } from "./settings";
import { mr as setup } from "./setup";
import { mr as status } from "./status";
import { mr as assistant } from "./assistant";
import { mr as thread } from "./thread";
import { mr as channels } from "./channels";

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
