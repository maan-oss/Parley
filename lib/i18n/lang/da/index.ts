// da: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { da as auth } from "./auth";
import { da as calls } from "./calls";
import { da as chats } from "./chats";
import { da as common } from "./common";
import { da as errors } from "./errors";
import { da as groupCall } from "./group-call";
import { da as groups } from "./groups";
import { da as history } from "./history";
import { da as info } from "./info";
import { da as media } from "./media";
import { da as meet } from "./meet";
import { da as notices } from "./notices";
import { da as settings } from "./settings";
import { da as setup } from "./setup";
import { da as status } from "./status";
import { da as assistant } from "./assistant";
import { da as thread } from "./thread";
import { da as channels } from "./channels";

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
