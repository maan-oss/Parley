// it: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { it as auth } from "./auth";
import { it as calls } from "./calls";
import { it as chats } from "./chats";
import { it as common } from "./common";
import { it as errors } from "./errors";
import { it as groupCall } from "./group-call";
import { it as groups } from "./groups";
import { it as history } from "./history";
import { it as info } from "./info";
import { it as media } from "./media";
import { it as meet } from "./meet";
import { it as notices } from "./notices";
import { it as settings } from "./settings";
import { it as setup } from "./setup";
import { it as status } from "./status";
import { it as assistant } from "./assistant";
import { it as thread } from "./thread";
import { it as channels } from "./channels";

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
