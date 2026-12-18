// gu: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { gu as auth } from "./auth";
import { gu as calls } from "./calls";
import { gu as chats } from "./chats";
import { gu as channels } from "./channels";
import { gu as common } from "./common";
import { gu as errors } from "./errors";
import { gu as groupCall } from "./group-call";
import { gu as groups } from "./groups";
import { gu as history } from "./history";
import { gu as info } from "./info";
import { gu as media } from "./media";
import { gu as meet } from "./meet";
import { gu as notices } from "./notices";
import { gu as settings } from "./settings";
import { gu as setup } from "./setup";
import { gu as status } from "./status";
import { gu as assistant } from "./assistant";
import { gu as thread } from "./thread";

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
