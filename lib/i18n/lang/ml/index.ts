// ml: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ml as auth } from "./auth";
import { ml as calls } from "./calls";
import { ml as chats } from "./chats";
import { ml as common } from "./common";
import { ml as errors } from "./errors";
import { ml as groupCall } from "./group-call";
import { ml as groups } from "./groups";
import { ml as history } from "./history";
import { ml as info } from "./info";
import { ml as media } from "./media";
import { ml as meet } from "./meet";
import { ml as notices } from "./notices";
import { ml as settings } from "./settings";
import { ml as setup } from "./setup";
import { ml as status } from "./status";
import { ml as assistant } from "./assistant";
import { ml as thread } from "./thread";
import { ml as channels } from "./channels";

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
