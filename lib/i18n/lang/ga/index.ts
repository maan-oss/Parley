// ga: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ga as auth } from "./auth";
import { ga as calls } from "./calls";
import { ga as chats } from "./chats";
import { ga as common } from "./common";
import { ga as errors } from "./errors";
import { ga as groupCall } from "./group-call";
import { ga as groups } from "./groups";
import { ga as history } from "./history";
import { ga as info } from "./info";
import { ga as media } from "./media";
import { ga as meet } from "./meet";
import { ga as notices } from "./notices";
import { ga as settings } from "./settings";
import { ga as setup } from "./setup";
import { ga as status } from "./status";
import { ga as assistant } from "./assistant";
import { ga as thread } from "./thread";
import { ga as channels } from "./channels";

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
