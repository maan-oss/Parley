// Loaded before every end-to-end suite: test:e2e sets NODE_OPTIONS to import this file first.
//
// page.goto() returns when the server's HTML has loaded. React draws the page's buttons and attaches their handlers a moment
// later (RootMotion marks the page as hydrated when that's done). A click that lands in between does nothing, and the suite
// fails with a button that looks right but has no effect. Every suite that clicks after a goto was hit by this. So goto
// itself waits here, for every suite, instead of each suite waiting in its own way.
//
// It only waits for app pages: a same-origin HTML response. JSON, files and other origins are left alone.
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Page } = require(fileURLToPath(new URL("../node_modules/playwright-core/lib/client/page.js", import.meta.url)));

const APP = new URL(process.env.PARLEY_URL ?? "http://localhost:3100").origin;
const TIMEOUT = 30000;

const gotoOnce = Page.prototype.goto;
Page.prototype.goto = async function gotoHydrated(url, options) {
  const response = await gotoOnce.call(this, url, options);
  if (!response) return response;
  const { origin } = new URL(response.url());
  const type = response.headers()["content-type"] ?? "";
  if (origin !== APP || !type.includes("text/html")) return response;
  try {
    await this.waitForFunction(() => document.documentElement.dataset.hydrated === "true", null, { timeout: TIMEOUT, polling: 25 });
  } catch (err) {
    throw new Error(`${response.url()} never hydrated within ${TIMEOUT} ms (${err.message.split("\n")[0]})`);
  }
  return response;
};

// A browser that has never opened Parley is shown the opening film, which rests on its title until Create account or Sign in
// is chosen (components/parley/first-run.tsx). The suites are about what comes after it, so every browser they open has
// already seen it, as a returning person's has. The first-run suite takes the cookie away again to watch the film itself.
const { Browser } = require(fileURLToPath(new URL("../node_modules/playwright-core/lib/client/browser.js", import.meta.url)));
const newContextOnce = Browser.prototype.newContext;
Browser.prototype.newContext = async function newContextSeen(options) {
  const context = await newContextOnce.call(this, options);
  await context.addCookies([{ name: "parley-hello", value: "1", url: APP }]);
  return context;
};

// A suite that signs out by clearing every cookie is still a browser that has been here before.
const { BrowserContext } = require(fileURLToPath(new URL("../node_modules/playwright-core/lib/client/browserContext.js", import.meta.url)));
const clearCookiesOnce = BrowserContext.prototype.clearCookies;
BrowserContext.prototype.clearCookies = async function clearCookiesSeen(options) {
  await clearCookiesOnce.call(this, options);
  if (!options || Object.keys(options).length === 0) await this.addCookies([{ name: "parley-hello", value: "1", url: APP }]);
};

// An update's controls step aside a couple of seconds after they show (status-viewer.tsx), and a tap on the update brings them
// back, as a person does before reaching for one. A suite clicking one of them while they're away taps the update first, the
// same way; anything else is clicked as it is.
const { Locator } = require(fileURLToPath(new URL("../node_modules/playwright-core/lib/client/locator.js", import.meta.url)));
const clickOnce = Locator.prototype.click;
Locator.prototype.click = async function clickShown(options) {
  try {
    if ((await this.count()) === 1)
      await this.evaluate(
        (el) => {
          const frame = el.closest("[data-story-frame]");
          if (frame && getComputedStyle(el).pointerEvents === "none") frame.querySelector("[data-story-reveal]")?.click();
        },
        null,
        { timeout: 1000 },
      );
  } catch {
    // Not there yet, or gone: the click below waits for it as usual.
  }
  return clickOnce.call(this, options);
};
