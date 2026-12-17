// hr: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { hr as auth } from "./auth";
import { hr as calls } from "./calls";
import { hr as chats } from "./chats";
import { hr as common } from "./common";
import { hr as errors } from "./errors";
import { hr as groupCall } from "./group-call";
import { hr as groups } from "./groups";
import { hr as history } from "./history";
import { hr as info } from "./info";
import { hr as media } from "./media";
import { hr as meet } from "./meet";
import { hr as notices } from "./notices";
import { hr as settings } from "./settings";
import { hr as setup } from "./setup";
import { hr as status } from "./status";
import { hr as assistant } from "./assistant";
import { hr as thread } from "./thread";
import { hr as channels } from "./channels";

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
