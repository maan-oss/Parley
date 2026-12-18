// ta: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ta as auth } from "./auth";
import { ta as calls } from "./calls";
import { ta as chats } from "./chats";
import { ta as common } from "./common";
import { ta as errors } from "./errors";
import { ta as groupCall } from "./group-call";
import { ta as groups } from "./groups";
import { ta as history } from "./history";
import { ta as info } from "./info";
import { ta as media } from "./media";
import { ta as meet } from "./meet";
import { ta as notices } from "./notices";
import { ta as settings } from "./settings";
import { ta as setup } from "./setup";
import { ta as status } from "./status";
import { ta as assistant } from "./assistant";
import { ta as thread } from "./thread";
import { ta as channels } from "./channels";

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
