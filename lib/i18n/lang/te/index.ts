// te: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { te as auth } from "./auth";
import { te as calls } from "./calls";
import { te as chats } from "./chats";
import { te as common } from "./common";
import { te as errors } from "./errors";
import { te as groupCall } from "./group-call";
import { te as groups } from "./groups";
import { te as history } from "./history";
import { te as info } from "./info";
import { te as media } from "./media";
import { te as meet } from "./meet";
import { te as notices } from "./notices";
import { te as settings } from "./settings";
import { te as setup } from "./setup";
import { te as status } from "./status";
import { te as assistant } from "./assistant";
import { te as thread } from "./thread";
import { te as channels } from "./channels";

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
