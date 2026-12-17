// ha: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ha as auth } from "./auth";
import { ha as calls } from "./calls";
import { ha as chats } from "./chats";
import { ha as common } from "./common";
import { ha as errors } from "./errors";
import { ha as groupCall } from "./group-call";
import { ha as groups } from "./groups";
import { ha as history } from "./history";
import { ha as info } from "./info";
import { ha as media } from "./media";
import { ha as meet } from "./meet";
import { ha as notices } from "./notices";
import { ha as settings } from "./settings";
import { ha as setup } from "./setup";
import { ha as status } from "./status";
import { ha as assistant } from "./assistant";
import { ha as thread } from "./thread";
import { ha as channels } from "./channels";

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
