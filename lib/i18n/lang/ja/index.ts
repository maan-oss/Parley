// ja: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ja as auth } from "./auth";
import { ja as calls } from "./calls";
import { ja as chats } from "./chats";
import { ja as common } from "./common";
import { ja as errors } from "./errors";
import { ja as groupCall } from "./group-call";
import { ja as groups } from "./groups";
import { ja as history } from "./history";
import { ja as info } from "./info";
import { ja as media } from "./media";
import { ja as meet } from "./meet";
import { ja as notices } from "./notices";
import { ja as settings } from "./settings";
import { ja as setup } from "./setup";
import { ja as status } from "./status";
import { ja as assistant } from "./assistant";
import { ja as thread } from "./thread";
import { ja as channels } from "./channels";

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
