// Runs once when the Node server starts: starts the scheduled-call reminders and scheduled messages, reads the link
// preview test override (PARLEY_PREVIEW_ALLOW_PRIVATE, off by default) so it can't change while the server runs, and
// on shutdown stops the timers and closes the database, so its write-ahead log is folded back in.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // The schema is in place before the server takes a request or the scheduler reads the database.
    // The database may not be taking connections yet: still starting at boot, or restarting under an update (apt restarts
    // Postgres, and needrestart this server with it, while Postgres is shutting down). A start that failed here once left
    // every request failing until the next restart (seen 8 Dec: four minutes of errors during an update), so it is tried
    // again every 2 s for two minutes, requests waiting meanwhile; then the process ends and the service manager
    // (Restart=always) starts it afresh.
    const { migrate } = await import("./lib/server/db");
    for (let attempt = 1; ; attempt++) {
      try {
        await migrate();
        break;
      } catch (err) {
        if (attempt >= 60) {
          console.error("the database never came up; ending so the service starts again", err);
          process.exit(1);
        }
        if (attempt === 1 || attempt % 10 === 0) console.error(`the database isn't ready (try ${attempt}); waiting`, (err as Error)?.message ?? err);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
    // Every language's words are loaded before a page is drawn, since the server draws them synchronously.
    const { loadAllLanguages } = await import("./lib/i18n");
    await loadAllLanguages();
    // The link pictures that are the same for every link of their kind, drawn once now, a little after the server is up
    // (lib/og-cards.ts).
    setTimeout(() => void import("./lib/og-cards").then((m) => m.drawFixedCards()).catch(() => {}), 15_000).unref?.();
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
