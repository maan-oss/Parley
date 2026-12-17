// th: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { th as auth } from "./auth";
import { th as calls } from "./calls";
import { th as chats } from "./chats";
import { th as common } from "./common";
import { th as errors } from "./errors";
import { th as groupCall } from "./group-call";
import { th as groups } from "./groups";
import { th as history } from "./history";
import { th as info } from "./info";
import { th as media } from "./media";
import { th as meet } from "./meet";
import { th as notices } from "./notices";
import { th as settings } from "./settings";
import { th as setup } from "./setup";
import { th as status } from "./status";
import { th as assistant } from "./assistant";
import { th as thread } from "./thread";
import { th as channels } from "./channels";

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
