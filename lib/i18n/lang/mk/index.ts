// mk: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { mk as auth } from "./auth";
import { mk as calls } from "./calls";
import { mk as chats } from "./chats";
import { mk as common } from "./common";
import { mk as errors } from "./errors";
import { mk as groupCall } from "./group-call";
import { mk as groups } from "./groups";
import { mk as history } from "./history";
import { mk as info } from "./info";
import { mk as media } from "./media";
import { mk as meet } from "./meet";
import { mk as notices } from "./notices";
import { mk as settings } from "./settings";
import { mk as setup } from "./setup";
import { mk as status } from "./status";
import { mk as assistant } from "./assistant";
import { mk as thread } from "./thread";
import { mk as channels } from "./channels";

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
