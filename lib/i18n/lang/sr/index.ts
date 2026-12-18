// sr: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { sr as auth } from "./auth";
import { sr as calls } from "./calls";
import { sr as chats } from "./chats";
import { sr as common } from "./common";
import { sr as errors } from "./errors";
import { sr as groupCall } from "./group-call";
import { sr as groups } from "./groups";
import { sr as history } from "./history";
import { sr as info } from "./info";
import { sr as media } from "./media";
import { sr as meet } from "./meet";
import { sr as notices } from "./notices";
import { sr as settings } from "./settings";
import { sr as setup } from "./setup";
import { sr as status } from "./status";
import { sr as assistant } from "./assistant";
import { sr as thread } from "./thread";
import { sr as channels } from "./channels";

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
