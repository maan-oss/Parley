// kk: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { kk as auth } from "./auth";
import { kk as calls } from "./calls";
import { kk as chats } from "./chats";
import { kk as common } from "./common";
import { kk as errors } from "./errors";
import { kk as groupCall } from "./group-call";
import { kk as groups } from "./groups";
import { kk as history } from "./history";
import { kk as info } from "./info";
import { kk as media } from "./media";
import { kk as meet } from "./meet";
import { kk as notices } from "./notices";
import { kk as settings } from "./settings";
import { kk as setup } from "./setup";
import { kk as status } from "./status";
import { kk as assistant } from "./assistant";
import { kk as thread } from "./thread";
import { kk as channels } from "./channels";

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
