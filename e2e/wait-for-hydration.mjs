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
