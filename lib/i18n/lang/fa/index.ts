// fa: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { fa as auth } from "./auth";
import { fa as calls } from "./calls";
import { fa as chats } from "./chats";
import { fa as common } from "./common";
import { fa as errors } from "./errors";
import { fa as groupCall } from "./group-call";
import { fa as groups } from "./groups";
import { fa as history } from "./history";
import { fa as info } from "./info";
import { fa as media } from "./media";
import { fa as meet } from "./meet";
import { fa as notices } from "./notices";
import { fa as settings } from "./settings";
import { fa as setup } from "./setup";
import { fa as status } from "./status";
import { fa as assistant } from "./assistant";
import { fa as thread } from "./thread";
import { fa as channels } from "./channels";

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
