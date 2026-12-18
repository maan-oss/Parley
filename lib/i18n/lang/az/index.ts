// az: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { az as auth } from "./auth";
import { az as calls } from "./calls";
import { az as chats } from "./chats";
import { az as common } from "./common";
import { az as errors } from "./errors";
import { az as groupCall } from "./group-call";
import { az as groups } from "./groups";
import { az as history } from "./history";
import { az as info } from "./info";
import { az as media } from "./media";
import { az as meet } from "./meet";
import { az as notices } from "./notices";
import { az as settings } from "./settings";
import { az as setup } from "./setup";
import { az as status } from "./status";
import { az as assistant } from "./assistant";
import { az as thread } from "./thread";
import { az as channels } from "./channels";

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
