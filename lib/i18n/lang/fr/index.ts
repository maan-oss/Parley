// fr: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { fr as auth } from "./auth";
import { fr as calls } from "./calls";
import { fr as chats } from "./chats";
import { fr as channels } from "./channels";
import { fr as common } from "./common";
import { fr as errors } from "./errors";
import { fr as groupCall } from "./group-call";
import { fr as groups } from "./groups";
import { fr as history } from "./history";
import { fr as info } from "./info";
import { fr as media } from "./media";
import { fr as meet } from "./meet";
import { fr as notices } from "./notices";
import { fr as settings } from "./settings";
import { fr as setup } from "./setup";
import { fr as status } from "./status";
import { fr as assistant } from "./assistant";
import { fr as thread } from "./thread";

const dictionary = {
  assistant,
  auth,
  calls,
  channels,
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
