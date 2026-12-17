// sw: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { sw as auth } from "./auth";
import { sw as calls } from "./calls";
import { sw as chats } from "./chats";
import { sw as common } from "./common";
import { sw as errors } from "./errors";
import { sw as groupCall } from "./group-call";
import { sw as groups } from "./groups";
import { sw as history } from "./history";
import { sw as info } from "./info";
import { sw as media } from "./media";
import { sw as meet } from "./meet";
import { sw as notices } from "./notices";
import { sw as settings } from "./settings";
import { sw as setup } from "./setup";
import { sw as status } from "./status";
import { sw as assistant } from "./assistant";
import { sw as thread } from "./thread";
import { sw as channels } from "./channels";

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
