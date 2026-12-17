// cs: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { cs as auth } from "./auth";
import { cs as calls } from "./calls";
import { cs as chats } from "./chats";
import { cs as common } from "./common";
import { cs as errors } from "./errors";
import { cs as groupCall } from "./group-call";
import { cs as groups } from "./groups";
import { cs as history } from "./history";
import { cs as info } from "./info";
import { cs as media } from "./media";
import { cs as meet } from "./meet";
import { cs as notices } from "./notices";
import { cs as settings } from "./settings";
import { cs as setup } from "./setup";
import { cs as status } from "./status";
import { cs as assistant } from "./assistant";
import { cs as thread } from "./thread";
import { cs as channels } from "./channels";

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
