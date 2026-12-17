// lo: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { lo as auth } from "./auth";
import { lo as calls } from "./calls";
import { lo as chats } from "./chats";
import { lo as common } from "./common";
import { lo as errors } from "./errors";
import { lo as groupCall } from "./group-call";
import { lo as groups } from "./groups";
import { lo as history } from "./history";
import { lo as info } from "./info";
import { lo as media } from "./media";
import { lo as meet } from "./meet";
import { lo as notices } from "./notices";
import { lo as settings } from "./settings";
import { lo as setup } from "./setup";
import { lo as status } from "./status";
import { lo as assistant } from "./assistant";
import { lo as thread } from "./thread";
import { lo as channels } from "./channels";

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
