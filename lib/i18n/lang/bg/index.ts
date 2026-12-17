// bg: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { bg as auth } from "./auth";
import { bg as calls } from "./calls";
import { bg as chats } from "./chats";
import { bg as common } from "./common";
import { bg as errors } from "./errors";
import { bg as groupCall } from "./group-call";
import { bg as groups } from "./groups";
import { bg as history } from "./history";
import { bg as info } from "./info";
import { bg as media } from "./media";
import { bg as meet } from "./meet";
import { bg as notices } from "./notices";
import { bg as settings } from "./settings";
import { bg as setup } from "./setup";
import { bg as status } from "./status";
import { bg as assistant } from "./assistant";
import { bg as thread } from "./thread";
import { bg as channels } from "./channels";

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
