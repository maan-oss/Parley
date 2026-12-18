// sv: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { sv as auth } from "./auth";
import { sv as calls } from "./calls";
import { sv as chats } from "./chats";
import { sv as common } from "./common";
import { sv as errors } from "./errors";
import { sv as groupCall } from "./group-call";
import { sv as groups } from "./groups";
import { sv as history } from "./history";
import { sv as info } from "./info";
import { sv as media } from "./media";
import { sv as meet } from "./meet";
import { sv as notices } from "./notices";
import { sv as settings } from "./settings";
import { sv as setup } from "./setup";
import { sv as status } from "./status";
import { sv as assistant } from "./assistant";
import { sv as thread } from "./thread";
import { sv as channels } from "./channels";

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
