// lv: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { lv as auth } from "./auth";
import { lv as calls } from "./calls";
import { lv as chats } from "./chats";
import { lv as common } from "./common";
import { lv as errors } from "./errors";
import { lv as groupCall } from "./group-call";
import { lv as groups } from "./groups";
import { lv as history } from "./history";
import { lv as info } from "./info";
import { lv as media } from "./media";
import { lv as meet } from "./meet";
import { lv as notices } from "./notices";
import { lv as settings } from "./settings";
import { lv as setup } from "./setup";
import { lv as status } from "./status";
import { lv as assistant } from "./assistant";
import { lv as thread } from "./thread";
import { lv as channels } from "./channels";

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
