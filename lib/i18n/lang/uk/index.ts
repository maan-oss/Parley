// uk: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { uk as auth } from "./auth";
import { uk as calls } from "./calls";
import { uk as chats } from "./chats";
import { uk as common } from "./common";
import { uk as errors } from "./errors";
import { uk as groupCall } from "./group-call";
import { uk as groups } from "./groups";
import { uk as history } from "./history";
import { uk as info } from "./info";
import { uk as media } from "./media";
import { uk as meet } from "./meet";
import { uk as notices } from "./notices";
import { uk as settings } from "./settings";
import { uk as setup } from "./setup";
import { uk as status } from "./status";
import { uk as assistant } from "./assistant";
import { uk as thread } from "./thread";
import { uk as channels } from "./channels";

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
