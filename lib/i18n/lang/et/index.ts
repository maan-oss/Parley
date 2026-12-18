// et: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { et as auth } from "./auth";
import { et as calls } from "./calls";
import { et as chats } from "./chats";
import { et as common } from "./common";
import { et as errors } from "./errors";
import { et as groupCall } from "./group-call";
import { et as groups } from "./groups";
import { et as history } from "./history";
import { et as info } from "./info";
import { et as media } from "./media";
import { et as meet } from "./meet";
import { et as notices } from "./notices";
import { et as settings } from "./settings";
import { et as setup } from "./setup";
import { et as status } from "./status";
import { et as assistant } from "./assistant";
import { et as thread } from "./thread";
import { et as channels } from "./channels";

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
