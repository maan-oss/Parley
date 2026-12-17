// fil: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { fil as auth } from "./auth";
import { fil as calls } from "./calls";
import { fil as chats } from "./chats";
import { fil as common } from "./common";
import { fil as errors } from "./errors";
import { fil as groupCall } from "./group-call";
import { fil as groups } from "./groups";
import { fil as history } from "./history";
import { fil as info } from "./info";
import { fil as media } from "./media";
import { fil as meet } from "./meet";
import { fil as notices } from "./notices";
import { fil as settings } from "./settings";
import { fil as setup } from "./setup";
import { fil as status } from "./status";
import { fil as assistant } from "./assistant";
import { fil as thread } from "./thread";
import { fil as channels } from "./channels";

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
