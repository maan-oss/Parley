// pt: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { pt as auth } from "./auth";
import { pt as calls } from "./calls";
import { pt as chats } from "./chats";
import { pt as common } from "./common";
import { pt as errors } from "./errors";
import { pt as groupCall } from "./group-call";
import { pt as groups } from "./groups";
import { pt as history } from "./history";
import { pt as info } from "./info";
import { pt as media } from "./media";
import { pt as meet } from "./meet";
import { pt as notices } from "./notices";
import { pt as settings } from "./settings";
import { pt as setup } from "./setup";
import { pt as status } from "./status";
import { pt as assistant } from "./assistant";
import { pt as thread } from "./thread";
import { pt as channels } from "./channels";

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
