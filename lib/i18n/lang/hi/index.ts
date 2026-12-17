// hi: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { hi as auth } from "./auth";
import { hi as calls } from "./calls";
import { hi as chats } from "./chats";
import { hi as channels } from "./channels";
import { hi as common } from "./common";
import { hi as errors } from "./errors";
import { hi as groupCall } from "./group-call";
import { hi as groups } from "./groups";
import { hi as history } from "./history";
import { hi as info } from "./info";
import { hi as media } from "./media";
import { hi as meet } from "./meet";
import { hi as notices } from "./notices";
import { hi as settings } from "./settings";
import { hi as setup } from "./setup";
import { hi as status } from "./status";
import { hi as assistant } from "./assistant";
import { hi as thread } from "./thread";

const dictionary = {
  assistant,
  auth,
  calls,
  channels,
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
