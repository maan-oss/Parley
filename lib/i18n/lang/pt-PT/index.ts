// pt-PT: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { ptPT as auth } from "./auth";
import { ptPT as calls } from "./calls";
import { ptPT as chats } from "./chats";
import { ptPT as common } from "./common";
import { ptPT as errors } from "./errors";
import { ptPT as groupCall } from "./group-call";
import { ptPT as groups } from "./groups";
import { ptPT as history } from "./history";
import { ptPT as info } from "./info";
import { ptPT as media } from "./media";
import { ptPT as meet } from "./meet";
import { ptPT as notices } from "./notices";
import { ptPT as settings } from "./settings";
import { ptPT as setup } from "./setup";
import { ptPT as status } from "./status";
import { ptPT as assistant } from "./assistant";
import { ptPT as thread } from "./thread";
import { ptPT as channels } from "./channels";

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
