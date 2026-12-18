// de: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { de as auth } from "./auth";
import { de as calls } from "./calls";
import { de as chats } from "./chats";
import { de as common } from "./common";
import { de as errors } from "./errors";
import { de as groupCall } from "./group-call";
import { de as groups } from "./groups";
import { de as history } from "./history";
import { de as info } from "./info";
import { de as media } from "./media";
import { de as meet } from "./meet";
import { de as notices } from "./notices";
import { de as settings } from "./settings";
import { de as setup } from "./setup";
import { de as status } from "./status";
import { de as assistant } from "./assistant";
import { de as thread } from "./thread";
import { de as channels } from "./channels";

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
