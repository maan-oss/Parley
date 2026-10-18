// Runs once when the Node server starts: starts the scheduled-call reminders and scheduled messages, reads the link
// preview test override (PARLEY_PREVIEW_ALLOW_PRIVATE, off by default) so it can't change while the server runs, and
// on shutdown stops the timers and closes the database, so its write-ahead log is folded back in.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // The schema is in place before the server takes a request or the scheduler reads the database.
    const { migrate } = await import("./lib/server/db");
    await migrate();
    // Every language's words are loaded before a page is drawn, since the server draws them synchronously.
    const { loadAllLanguages } = await import("./lib/i18n");
    await loadAllLanguages();
    const { startScheduler, stopScheduler } = await import("./lib/server/scheduler");
    startScheduler();
    const { readPreviewConfig } = await import("./lib/server/link-preview");
    readPreviewConfig();
    const { close } = await import("./lib/server/pg");
    let stopping = false;
    const stop = () => {
      if (stopping) return;
      stopping = true;
      stopScheduler();
      close()
        .catch((err) => console.error("closing the database", err))
        .finally(() => process.exit(0));
    };
    process.once("SIGTERM", stop);
    process.once("SIGINT", stop);
    // A background task that fails must not end the server: its error is logged, and the next request or timer goes on.
    process.on("unhandledRejection", (reason) => console.error("unhandled promise rejection", reason));
  }
}
