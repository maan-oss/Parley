// ps: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ps as auth } from "./auth";
import { ps as calls } from "./calls";
import { ps as chats } from "./chats";
import { ps as common } from "./common";
import { ps as errors } from "./errors";
import { ps as groupCall } from "./group-call";
import { ps as groups } from "./groups";
import { ps as history } from "./history";
import { ps as info } from "./info";
import { ps as media } from "./media";
import { ps as meet } from "./meet";
import { ps as notices } from "./notices";
import { ps as settings } from "./settings";
import { ps as setup } from "./setup";
import { ps as status } from "./status";
import { ps as assistant } from "./assistant";
import { ps as thread } from "./thread";
import { ps as channels } from "./channels";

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
