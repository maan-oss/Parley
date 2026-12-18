// fi: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { fi as auth } from "./auth";
import { fi as calls } from "./calls";
import { fi as chats } from "./chats";
import { fi as common } from "./common";
import { fi as errors } from "./errors";
import { fi as groupCall } from "./group-call";
import { fi as groups } from "./groups";
import { fi as history } from "./history";
import { fi as info } from "./info";
import { fi as media } from "./media";
import { fi as meet } from "./meet";
import { fi as notices } from "./notices";
import { fi as settings } from "./settings";
import { fi as setup } from "./setup";
import { fi as status } from "./status";
import { fi as assistant } from "./assistant";
import { fi as thread } from "./thread";
import { fi as channels } from "./channels";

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
