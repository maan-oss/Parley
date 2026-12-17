// nb: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { nb as auth } from "./auth";
import { nb as calls } from "./calls";
import { nb as chats } from "./chats";
import { nb as common } from "./common";
import { nb as errors } from "./errors";
import { nb as groupCall } from "./group-call";
import { nb as groups } from "./groups";
import { nb as history } from "./history";
import { nb as info } from "./info";
import { nb as media } from "./media";
import { nb as meet } from "./meet";
import { nb as notices } from "./notices";
import { nb as settings } from "./settings";
import { nb as setup } from "./setup";
import { nb as status } from "./status";
import { nb as assistant } from "./assistant";
import { nb as thread } from "./thread";
import { nb as channels } from "./channels";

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
