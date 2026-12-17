// hu: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { hu as auth } from "./auth";
import { hu as calls } from "./calls";
import { hu as chats } from "./chats";
import { hu as common } from "./common";
import { hu as errors } from "./errors";
import { hu as groupCall } from "./group-call";
import { hu as groups } from "./groups";
import { hu as history } from "./history";
import { hu as info } from "./info";
import { hu as media } from "./media";
import { hu as meet } from "./meet";
import { hu as notices } from "./notices";
import { hu as settings } from "./settings";
import { hu as setup } from "./setup";
import { hu as status } from "./status";
import { hu as assistant } from "./assistant";
import { hu as thread } from "./thread";
import { hu as channels } from "./channels";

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
