// sk: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { sk as auth } from "./auth";
import { sk as calls } from "./calls";
import { sk as chats } from "./chats";
import { sk as common } from "./common";
import { sk as errors } from "./errors";
import { sk as groupCall } from "./group-call";
import { sk as groups } from "./groups";
import { sk as history } from "./history";
import { sk as info } from "./info";
import { sk as media } from "./media";
import { sk as meet } from "./meet";
import { sk as notices } from "./notices";
import { sk as settings } from "./settings";
import { sk as setup } from "./setup";
import { sk as status } from "./status";
import { sk as assistant } from "./assistant";
import { sk as thread } from "./thread";
import { sk as channels } from "./channels";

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
