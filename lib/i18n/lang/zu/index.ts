// zu: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { zu as auth } from "./auth";
import { zu as calls } from "./calls";
import { zu as chats } from "./chats";
import { zu as common } from "./common";
import { zu as errors } from "./errors";
import { zu as groupCall } from "./group-call";
import { zu as groups } from "./groups";
import { zu as history } from "./history";
import { zu as info } from "./info";
import { zu as media } from "./media";
import { zu as meet } from "./meet";
import { zu as notices } from "./notices";
import { zu as settings } from "./settings";
import { zu as setup } from "./setup";
import { zu as status } from "./status";
import { zu as assistant } from "./assistant";
import { zu as thread } from "./thread";
import { zu as channels } from "./channels";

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
