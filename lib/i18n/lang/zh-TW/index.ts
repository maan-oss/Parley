// zh-TW: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { zhTW as auth } from "./auth";
import { zhTW as calls } from "./calls";
import { zhTW as chats } from "./chats";
import { zhTW as common } from "./common";
import { zhTW as errors } from "./errors";
import { zhTW as groupCall } from "./group-call";
import { zhTW as groups } from "./groups";
import { zhTW as history } from "./history";
import { zhTW as info } from "./info";
import { zhTW as media } from "./media";
import { zhTW as meet } from "./meet";
import { zhTW as notices } from "./notices";
import { zhTW as settings } from "./settings";
import { zhTW as setup } from "./setup";
import { zhTW as status } from "./status";
import { zhTW as assistant } from "./assistant";
import { zhTW as thread } from "./thread";
import { zhTW as channels } from "./channels";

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
