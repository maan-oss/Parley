// nl: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { nl as auth } from "./auth";
import { nl as calls } from "./calls";
import { nl as chats } from "./chats";
import { nl as common } from "./common";
import { nl as errors } from "./errors";
import { nl as groupCall } from "./group-call";
import { nl as groups } from "./groups";
import { nl as history } from "./history";
import { nl as info } from "./info";
import { nl as media } from "./media";
import { nl as meet } from "./meet";
import { nl as notices } from "./notices";
import { nl as settings } from "./settings";
import { nl as setup } from "./setup";
import { nl as status } from "./status";
import { nl as assistant } from "./assistant";
import { nl as thread } from "./thread";
import { nl as channels } from "./channels";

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
