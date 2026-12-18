// zh-CN: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { zhCN as auth } from "./auth";
import { zhCN as calls } from "./calls";
import { zhCN as chats } from "./chats";
import { zhCN as common } from "./common";
import { zhCN as errors } from "./errors";
import { zhCN as groupCall } from "./group-call";
import { zhCN as groups } from "./groups";
import { zhCN as history } from "./history";
import { zhCN as info } from "./info";
import { zhCN as media } from "./media";
import { zhCN as meet } from "./meet";
import { zhCN as notices } from "./notices";
import { zhCN as settings } from "./settings";
import { zhCN as setup } from "./setup";
import { zhCN as status } from "./status";
import { zhCN as assistant } from "./assistant";
import { zhCN as thread } from "./thread";
import { zhCN as channels } from "./channels";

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
