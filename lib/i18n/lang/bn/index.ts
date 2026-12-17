// bn: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { bn as auth } from "./auth";
import { bn as calls } from "./calls";
import { bn as chats } from "./chats";
import { bn as common } from "./common";
import { bn as errors } from "./errors";
import { bn as groupCall } from "./group-call";
import { bn as groups } from "./groups";
import { bn as history } from "./history";
import { bn as info } from "./info";
import { bn as media } from "./media";
import { bn as meet } from "./meet";
import { bn as notices } from "./notices";
import { bn as settings } from "./settings";
import { bn as setup } from "./setup";
import { bn as status } from "./status";
import { bn as assistant } from "./assistant";
import { bn as thread } from "./thread";
import { bn as channels } from "./channels";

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
