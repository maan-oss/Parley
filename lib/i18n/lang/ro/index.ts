// ro: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ro as auth } from "./auth";
import { ro as calls } from "./calls";
import { ro as chats } from "./chats";
import { ro as common } from "./common";
import { ro as errors } from "./errors";
import { ro as groupCall } from "./group-call";
import { ro as groups } from "./groups";
import { ro as history } from "./history";
import { ro as info } from "./info";
import { ro as media } from "./media";
import { ro as meet } from "./meet";
import { ro as notices } from "./notices";
import { ro as settings } from "./settings";
import { ro as setup } from "./setup";
import { ro as status } from "./status";
import { ro as assistant } from "./assistant";
import { ro as thread } from "./thread";
import { ro as channels } from "./channels";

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
