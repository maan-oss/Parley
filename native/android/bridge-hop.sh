#!/bin/bash
# The bridge uniffi writes wakes a waiting call on the engine's own thread, while the engine still holds that call's lock. The app always
# hops to another thread there, but a screen test doesn't: it asked again on the spot and the engine stood still for good. In tests the
# wake is handed to a thread of its own. Run after the bridge is written; doing it twice changes nothing.
python3 - "$1" <<'P'
import sys
f = sys.argv[1]; s = open(f).read()
old = "        uniffiContinuationHandleMap.remove(data).resume(pollResult)\n    }\n}\n"
new = """        val waiting = uniffiContinuationHandleMap.remove(data)
        val hop = testHop
        if (hop == null) waiting.resume(pollResult) else hop.execute { waiting.resume(pollResult) }
    }

    private val testHop: java.util.concurrent.Executor? =
        if (android.os.Build.FINGERPRINT == "robolectric") java.util.concurrent.Executors.newCachedThreadPool { Thread(it, "engine-hop").apply { isDaemon = true } } else null
}
"""
if "testHop" not in s:
    if s.count(old) != 1: sys.exit("bridge-hop: the bridge has changed, look at it")
    open(f, "w").write(s.replace(old, new))
P
