// es: every area's strings, for lib/i18n/index.ts to load when this language is chosen.
import { es as auth } from "./auth";
import { es as calls } from "./calls";
import { es as chats } from "./chats";
import { es as common } from "./common";
import { es as errors } from "./errors";
import { es as groupCall } from "./group-call";
import { es as groups } from "./groups";
import { es as history } from "./history";
import { es as info } from "./info";
import { es as media } from "./media";
import { es as meet } from "./meet";
import { es as notices } from "./notices";
import { es as settings } from "./settings";
import { es as setup } from "./setup";
import { es as status } from "./status";
import { es as assistant } from "./assistant";
import { es as thread } from "./thread";
import { es as channels } from "./channels";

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
