// sq: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { sq as auth } from "./auth";
import { sq as calls } from "./calls";
import { sq as chats } from "./chats";
import { sq as common } from "./common";
import { sq as errors } from "./errors";
import { sq as groupCall } from "./group-call";
import { sq as groups } from "./groups";
import { sq as history } from "./history";
import { sq as info } from "./info";
import { sq as media } from "./media";
import { sq as meet } from "./meet";
import { sq as notices } from "./notices";
import { sq as settings } from "./settings";
import { sq as setup } from "./setup";
import { sq as status } from "./status";
import { sq as assistant } from "./assistant";
import { sq as thread } from "./thread";
import { sq as channels } from "./channels";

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
