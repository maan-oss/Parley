// ko: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ko as auth } from "./auth";
import { ko as calls } from "./calls";
import { ko as chats } from "./chats";
import { ko as common } from "./common";
import { ko as errors } from "./errors";
import { ko as groupCall } from "./group-call";
import { ko as groups } from "./groups";
import { ko as history } from "./history";
import { ko as info } from "./info";
import { ko as media } from "./media";
import { ko as meet } from "./meet";
import { ko as notices } from "./notices";
import { ko as settings } from "./settings";
import { ko as setup } from "./setup";
import { ko as status } from "./status";
import { ko as assistant } from "./assistant";
import { ko as thread } from "./thread";
import { ko as channels } from "./channels";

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
