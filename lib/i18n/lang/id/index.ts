// id: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { id as auth } from "./auth";
import { id as calls } from "./calls";
import { id as chats } from "./chats";
import { id as common } from "./common";
import { id as errors } from "./errors";
import { id as groupCall } from "./group-call";
import { id as groups } from "./groups";
import { id as history } from "./history";
import { id as info } from "./info";
import { id as media } from "./media";
import { id as meet } from "./meet";
import { id as notices } from "./notices";
import { id as settings } from "./settings";
import { id as setup } from "./setup";
import { id as status } from "./status";
import { id as assistant } from "./assistant";
import { id as thread } from "./thread";
import { id as channels } from "./channels";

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
