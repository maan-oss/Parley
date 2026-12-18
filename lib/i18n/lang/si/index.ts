// si: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { si as auth } from "./auth";
import { si as calls } from "./calls";
import { si as chats } from "./chats";
import { si as common } from "./common";
import { si as errors } from "./errors";
import { si as groupCall } from "./group-call";
import { si as groups } from "./groups";
import { si as history } from "./history";
import { si as info } from "./info";
import { si as media } from "./media";
import { si as meet } from "./meet";
import { si as notices } from "./notices";
import { si as settings } from "./settings";
import { si as setup } from "./setup";
import { si as status } from "./status";
import { si as assistant } from "./assistant";
import { si as thread } from "./thread";
import { si as channels } from "./channels";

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
