// vi: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { vi as auth } from "./auth";
import { vi as calls } from "./calls";
import { vi as chats } from "./chats";
import { vi as common } from "./common";
import { vi as errors } from "./errors";
import { vi as groupCall } from "./group-call";
import { vi as groups } from "./groups";
import { vi as history } from "./history";
import { vi as info } from "./info";
import { vi as media } from "./media";
import { vi as meet } from "./meet";
import { vi as notices } from "./notices";
import { vi as settings } from "./settings";
import { vi as setup } from "./setup";
import { vi as status } from "./status";
import { vi as assistant } from "./assistant";
import { vi as thread } from "./thread";
import { vi as channels } from "./channels";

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
