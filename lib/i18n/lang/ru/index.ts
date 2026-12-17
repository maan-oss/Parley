// ru: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ru as auth } from "./auth";
import { ru as calls } from "./calls";
import { ru as chats } from "./chats";
import { ru as common } from "./common";
import { ru as errors } from "./errors";
import { ru as groupCall } from "./group-call";
import { ru as groups } from "./groups";
import { ru as history } from "./history";
import { ru as info } from "./info";
import { ru as media } from "./media";
import { ru as meet } from "./meet";
import { ru as notices } from "./notices";
import { ru as settings } from "./settings";
import { ru as setup } from "./setup";
import { ru as status } from "./status";
import { ru as assistant } from "./assistant";
import { ru as thread } from "./thread";
import { ru as channels } from "./channels";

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
