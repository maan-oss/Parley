// af: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { af as auth } from "./auth";
import { af as calls } from "./calls";
import { af as chats } from "./chats";
import { af as common } from "./common";
import { af as errors } from "./errors";
import { af as groupCall } from "./group-call";
import { af as groups } from "./groups";
import { af as history } from "./history";
import { af as info } from "./info";
import { af as media } from "./media";
import { af as meet } from "./meet";
import { af as notices } from "./notices";
import { af as settings } from "./settings";
import { af as setup } from "./setup";
import { af as status } from "./status";
import { af as assistant } from "./assistant";
import { af as thread } from "./thread";
import { af as channels } from "./channels";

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
