// uz: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { uz as auth } from "./auth";
import { uz as calls } from "./calls";
import { uz as chats } from "./chats";
import { uz as common } from "./common";
import { uz as errors } from "./errors";
import { uz as groupCall } from "./group-call";
import { uz as groups } from "./groups";
import { uz as history } from "./history";
import { uz as info } from "./info";
import { uz as media } from "./media";
import { uz as meet } from "./meet";
import { uz as notices } from "./notices";
import { uz as settings } from "./settings";
import { uz as setup } from "./setup";
import { uz as status } from "./status";
import { uz as assistant } from "./assistant";
import { uz as thread } from "./thread";
import { uz as channels } from "./channels";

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
