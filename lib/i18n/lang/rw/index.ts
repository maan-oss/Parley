// rw: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { rw as auth } from "./auth";
import { rw as calls } from "./calls";
import { rw as chats } from "./chats";
import { rw as common } from "./common";
import { rw as errors } from "./errors";
import { rw as groupCall } from "./group-call";
import { rw as groups } from "./groups";
import { rw as history } from "./history";
import { rw as info } from "./info";
import { rw as media } from "./media";
import { rw as meet } from "./meet";
import { rw as notices } from "./notices";
import { rw as settings } from "./settings";
import { rw as setup } from "./setup";
import { rw as status } from "./status";
import { rw as assistant } from "./assistant";
import { rw as thread } from "./thread";
import { rw as channels } from "./channels";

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
