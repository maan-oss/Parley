// he: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { he as auth } from "./auth";
import { he as calls } from "./calls";
import { he as chats } from "./chats";
import { he as common } from "./common";
import { he as errors } from "./errors";
import { he as groupCall } from "./group-call";
import { he as groups } from "./groups";
import { he as history } from "./history";
import { he as info } from "./info";
import { he as media } from "./media";
import { he as meet } from "./meet";
import { he as notices } from "./notices";
import { he as settings } from "./settings";
import { he as setup } from "./setup";
import { he as status } from "./status";
import { he as assistant } from "./assistant";
import { he as thread } from "./thread";
import { he as channels } from "./channels";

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
