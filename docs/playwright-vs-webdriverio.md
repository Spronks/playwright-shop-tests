# Playwright vs WebdriverIO

Notes collected while building this framework with Playwright 1.66, coming from
WebdriverIO. Written as I learn, so the list grows.

## Quick summary

| Topic                     | Playwright                                                  | WebdriverIO                                                                                                                |
| ------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Browsers                  | Patched Chromium, Firefox, WebKit (+ Chrome/Edge)           | Real browsers via WebDriver & WebDriver BiDi                                                                               |
| Real Safari / iOS devices | Not supported (WebKit is close, not identical)              | Supported (`safaridriver`, Appium)                                                                                         |
| Native mobile apps        | No                                                          | Yes, via Appium                                                                                                            |
| Cloud grids               | Works on major grids, with more limits                      | Built around WebDriver and Appium, mature support                                                                          |
| Locators                  | Lazy recipes, re-queried on every action; strict by default | Lazy `$` chainables (re-queried on commands; v10 adds strict `$`); `$$` resolves element collections                       |
| Stale elements            | Rarely an issue due to re-querying, not strictly impossible | Can still surface in races/retries; re-fetching after re-renders can hit a different item (e.g., first card after re-sort) |
| Waiting                   | Full actionability checks (visible, stable, hit)            | Auto-waits for existence; explicit for state                                                                               |
| Assertions                | Web-first, retrying (`expect(locator)`)                     | Retrying matchers in `expect-webdriverio`                                                                                  |
| Test runner               | Built in                                                    | Pluggable (Mocha, Jasmine, Cucumber)                                                                                       |
| Failure artifacts         | Built-in config (screenshot, video, trace)                  | Hooks plus reporters/services you add                                                                                      |
| Trace viewer              | Built in                                                    | No direct equivalent                                                                                                       |
| Docker                    | One official image, one service                             | Single container or multi-service Selenium Grid                                                                            |
| Env config                | `dotenv`, option `baseURL`                                  | `dotenv`, option `baseUrl`                                                                                                 |
| CI browsers               | `install --with-deps` or Playwright image                   | Runner's preinstalled or auto-fetched builds                                                                               |

## 1. Browsers and where tests can run

WebDriver is a W3C standard. Each vendor ships a driver (chromedriver,
geckodriver, safaridriver) that controls the same browser build users install.
Playwright instead ships patched builds of Chromium, Firefox and WebKit and
controls them over its own protocol. That gives it extra power (auto-waiting,
tracing, network control), but I'm testing a modified browser.

- Playwright's "WebKit" uses Safari's rendering engine but isn't Safari.
  Media and codec handling, some privacy and storage rules, and iOS quirks can differ.
- Playwright can't drive real iOS Safari on a device. WebdriverIO with Appium can.
- BrowserStack and Sauce Labs offer real Safari and real devices, built around
  WebDriver and Appium. Playwright can run on some grids with more limits on
  browser versions and devices.

**I'd choose WebdriverIO when:** the project needs native mobile apps, tests on
real Safari or real devices, or has a large existing WebdriverIO suite.

## 2. Locators and stale elements

**Playwright:** `page.getByTestId(...)` creates a locator, a stored recipe for
finding elements. Nothing is searched until I act on it or assert on it, and
the search runs again on every use. Re-renders can't break it.

To explore a page quickly you can run:
`npx playwright codegen https://practicesoftwaretesting.com`,
which shows the locator Playwright would pick for anything you click.

**WebdriverIO:** `$('...')` is lazy/chainable rather than an eager snapshot, and commands
re-query/retry—but that retry is also where re-renders can land on a different element
(e.g., "the first card" after a re-sort).

## 3. Page objects

Because a Playwright locator is lazy, it's safe to create locators in the
page object constructor (`this.productCards = page.getByTestId(...)`).

In WebdriverIO the convention is getters, so the lookup runs on each access
and gives the same "fresh search every time" behaviour:

```javascript
get productCards() { return $$('[data-test^="product-"]'); }
```

Storing `$$(...)` once in a constructor risks reusing a stale result.

## 4. Waiting and assertions

- **Playwright:** actions (`click`, `fill`, ...) auto-wait until the element is
  visible, enabled and stable. No explicit waits needed in most tests.
- **WebdriverIO:** I usually add explicit waits such as `waitForDisplayed()` or
  `waitForClickable()` before interacting.
- **Assertions, both tools:** an assertion on a plain value runs once and never
  retries. The retrying versions take the locator or element:
  - Playwright: `await expect(locator).toHaveCount(9)`
  - WebdriverIO: matchers from `expect-webdriverio` (`toBeDisplayed`, `toHaveText`, ...)
- Reading values: `locator.innerText()` returns a Promise, so
  `(await locator.innerText()).trim()`. It reads once and doesn't wait for the
  text to be correct. Use `toHaveText` for the comparison itself.

## 5. Config, environments and secrets

Same pattern in both: `dotenv` loads `.env` into `process.env`, `.env` is
git-ignored, `.env.example` documents the variables, and CI supplies real values
as secrets. Differences are only naming and location:

- Playwright: `baseURL` inside `use` in `playwright.config.js`
- WebdriverIO: `baseUrl` in `wdio.conf.js`

## 6. Failure artifacts, reporting and retries

**Playwright:** a few options in `playwright.config.js`:
screenshot, video and trace, kept only on failure, plus reporters
(`list` and `html` with `open: 'never'`). No hooks and no extra packages.

**WebdriverIO:** I'd write an `afterTest` hook that calls
`browser.saveScreenshot(...)` on failure and install a reporter (spec, Allure)
as a separate package.

The trace viewer has no direct WebdriverIO equivalent that I know of. It
records DOM snapshots before and after every action, network requests, console
output and the source line, so a failure can be stepped through afterwards.
The closest options are third-party services or a cloud grid's session recordings.

**Retries:** I keep one retry on CI. A test that needs more than that is flaky
and should be investigated, not retried harder. Playwright reports a test that
fails and then passes on retry as _flaky_ and keeps the first attempt's
artifacts as evidence. WebdriverIO configures retries per spec file or per
test (`specFileRetries`, `retries`).

## 7. Test runner

Playwright ships its own runner with parallelism, fixtures and projects.
WebdriverIO is a framework around a runner I choose (Mocha, Jasmine or
Cucumber), so there's more assembly up front and more flexibility.

## 8. Docker

Playwright publishes an official image with browsers and system dependencies
included, so the whole setup is one service in `docker-compose.yml`. The image
tag must match the installed Playwright version. A typical WebdriverIO Docker
setup has several services: a Selenium hub, browser node containers and the
test runner.

## 9. CI (GitHub Actions)

Built three workflows for the same suite: Playwright directly on the runner (A),
the job inside the official Playwright image (B1), and the project's own Dockerfile
through compose (B2). Run times were close and varied too much between runs to rank
them (roughly 1m05 for A and 1m08 for B1), so the choice rests on the other
differences. A is the main workflow; B1 and B2 are manual-only. A separate nightly
workflow runs the full suite.

- **Browsers & drivers:** Playwright pins and requires its own patched browser builds,
  so a standard CI runner needs `npx playwright install --with-deps` on every run
  (or `install-deps` when the browsers are restored from the `~/.cache/ms-playwright`
  cache), unless you use Microsoft's pre-baked Playwright image.
  WebdriverIO (v8.14+) manages matching drivers automatically: if you omit browserVersion, it uses the runner's preinstalled Chrome/Firefox and only fetches the matching driver (giving faster cold starts, at the risk of runner image updates shifting the browser version); if you set browserVersion, it ignores preinstalled browsers and downloads a pinned Chrome for Testing (or Firefox) build via @puppeteer/browsers.
- **Container jobs:** with Playwright the image is the easy way to get the browsers.
  The cost was a CI-only workaround: Firefox refuses to start as root when `HOME` belongs
  to another user, so the job needs `HOME=/root`. A WebdriverIO workflow on the stock
  runner never meets this, because it uses the runner's own browsers and user.
- **Version in several places:** a container job repeats the Playwright version in the
  workflow's image tag, in the Dockerfile and in `package.json`. All three have to match.
  WebdriverIO has no such coupling for browsers on the stock runner.
- **Same in both tools:** `actions/checkout`, `setup-node` with npm caching, `npm ci`,
  secrets and variables passed as environment variables to the job, artifact upload with
  `retention-days`, and lint and format steps before the tests.
- **Retries:** GitHub sets `CI=true`. Playwright's generated config reads it out of the box
  (`retries: process.env.CI ? 2 : 0`), which I lowered to 1. WebdriverIO retries default to 0 when omitted, so you add the `process.env.CI` check manually in `wdio.conf.js`.
  From there, you can configure retries either via `specFileRetries` (reruns the entire spec file in a new browser session) or framework options like `mochaOpts.retries` (reruns individual tests/scenarios in the existing session).
- **Artifacts:** Playwright's HTML report and traces are written by config options, so
  the workflow only uploads folders. With WebdriverIO the workflow would also depend on
  whichever reporter and screenshot hook I set up.
- **Schedule and gating (not tool-specific):** the nightly full-suite run uses a `schedule`
  trigger (cron, in UTC), and merging into `main` requires the `smoke-and-lint` check to
  pass. Both are GitHub features, so they would work the same way with WebdriverIO.

## 10. Tags and test selection

- **Playwright:** tags are built in (`test('...', { tag: '@smoke' }, ...)`), filtered
  with `--grep` and `--grep-invert`, and `--list` shows what a filter would run.
- **WebdriverIO:** no built-in tag concept. Common options: Mocha's grep on test titles,
  Cucumber tags, or named `suites` in `wdio.conf.js` that map to spec files.

## 11. Fixtures vs hooks

- **Playwright:** Fixtures combine setup and teardown (via `use`), are requested by name,
  are lazy, and can depend on other fixtures. Default scope is `test` (with `worker` scope
  available); `test.beforeEach`/`afterEach` still exist for one-off logic. Includes the
  built-in `request` fixture for API calls.
- **WebdriverIO:** Setup mainly uses hooks (`before`, `beforeEach`, `afterEach`) scoped to
  suites/files, often passing data via variables or `browser` state. No built-in API request fixture—typically uses `fetch`/`axios`/an HTTP client.
- **Running code in the browser:** `page.addInitScript` and `page.evaluate` accept a
  function plus **one** serializable argument. `browser.execute(fn, ...args)` accepts
  **multiple** (`...args`) serializable arguments.

## 12. API testing

- **Playwright:** The `request` fixture provides a built-in HTTP client (`APIRequestContext`).
  API tests share the same runner, fixtures, and reports as UI tests—using a separate
  project keeps them from multiplying across browsers. `expect(response).toBeOK()` asserts
  2xx status codes.
- **WebdriverIO:** No built-in API client, so API tests bring a separate HTTP library
  (e.g., `fetch`, `axios`, `undici`) and manage their own auth/reporting wiring.

## 13. Retrospective: what I found after building it

**Faster with Playwright**

- Getting started: the runner, reports, retries, parallelism and fixtures are built in, so there was little to assemble.
- Debugging CI failures: the trace viewer's network tab explained two flaky tests (a Firefox search test and a WebKit cart call) without rerunning anything.
- API tests in the same tool: the `request` fixture and a separate project meant no extra library or runner.

**Harder or slower**

- CI needs a browser install step (or an image), and in a container job Firefox needed `HOME=/root`. A WebdriverIO workflow on the stock runner avoids both.
- Fixtures take getting used to: requesting one triggers its setup even if the test never uses it.
- The tool is tied to its own browser builds, so real Safari and real devices are out of reach.

**Not tool-specific**

- The demo site's bot verification blocks the UI login on CI, and its data changes under the tests. Both would hit WebdriverIO the same way.
- Flaky tests come from three causes (timing, data, environment), and telling them apart before changing anything is the real skill.

**What I'd do differently**

- Host my own copy of the app in CI, to remove the environment flakiness and the bot check.
- Choose WebdriverIO only for native mobile, real Safari or devices, or a large existing suite.
