// ms: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ms as auth } from "./auth";
import { ms as calls } from "./calls";
import { ms as chats } from "./chats";
import { ms as common } from "./common";
import { ms as errors } from "./errors";
import { ms as groupCall } from "./group-call";
import { ms as groups } from "./groups";
import { ms as history } from "./history";
import { ms as info } from "./info";
import { ms as media } from "./media";
import { ms as meet } from "./meet";
import { ms as notices } from "./notices";
import { ms as settings } from "./settings";
import { ms as setup } from "./setup";
import { ms as status } from "./status";
import { ms as assistant } from "./assistant";
import { ms as thread } from "./thread";
import { ms as channels } from "./channels";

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
