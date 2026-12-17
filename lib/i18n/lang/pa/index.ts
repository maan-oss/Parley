// pa: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { pa as auth } from "./auth";
import { pa as calls } from "./calls";
import { pa as chats } from "./chats";
import { pa as common } from "./common";
import { pa as errors } from "./errors";
import { pa as groupCall } from "./group-call";
import { pa as groups } from "./groups";
import { pa as history } from "./history";
import { pa as info } from "./info";
import { pa as media } from "./media";
import { pa as meet } from "./meet";
import { pa as notices } from "./notices";
import { pa as settings } from "./settings";
import { pa as setup } from "./setup";
import { pa as status } from "./status";
import { pa as assistant } from "./assistant";
import { pa as thread } from "./thread";
import { pa as channels } from "./channels";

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
