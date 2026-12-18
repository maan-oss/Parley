// ca: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ca as auth } from "./auth";
import { ca as calls } from "./calls";
import { ca as chats } from "./chats";
import { ca as common } from "./common";
import { ca as errors } from "./errors";
import { ca as groupCall } from "./group-call";
import { ca as groups } from "./groups";
import { ca as history } from "./history";
import { ca as info } from "./info";
import { ca as media } from "./media";
import { ca as meet } from "./meet";
import { ca as notices } from "./notices";
import { ca as settings } from "./settings";
import { ca as setup } from "./setup";
import { ca as status } from "./status";
import { ca as assistant } from "./assistant";
import { ca as thread } from "./thread";
import { ca as channels } from "./channels";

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
