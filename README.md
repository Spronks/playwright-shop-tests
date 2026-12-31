# playwright-shop-tests

A test automation framework built from scratch with Playwright, running against
the public demo app [Practice Software Testing](https://practicesoftwaretesting.com).

## Goals

- Learn Playwright's fundamentals and compare it with my WebdriverIO experience.
- Build a framework I can explain and defend: structure, config, reporting, Docker and CI.

## Why Playwright

- I chose Playwright for its wide industry adoption and for features that cover a lot out of the box: a built-in test runner, auto-waiting, and the trace viewer.
- The trade-off is that Playwright runs its own patched browser builds, which can differ from what users have installed. It can't drive real Safari or real iOS devices, and its support for cloud grids like BrowserStack and Sauce Labs is more limited than WebdriverIO's.
- I would choose WebdriverIO instead for native mobile testing via Appium, for requirements to test on real Safari or real devices, or for a team with a large existing WebdriverIO suite.

## Setup

Developed on Node.js 26; any current LTS version should work.

1. Install dependencies and the Playwright browsers:

   ```bash
   npm install
   npx playwright install
   ```

2. Create your local config by copying the example file:

   ```bash
   cp .env.example .env
   ```

   Then fill in the values in `.env`:

   - `BASE_URL`: the app under test (`https://practicesoftwaretesting.com`)
   - `USER_EMAIL` and `USER_PASSWORD`: the test customer credentials, published on the demo site's login page

   `.env` is git-ignored and never committed. `.env.example` documents which variables are required.

3. Run the tests:

   ```bash
   npx playwright test
   ```

If a required variable is missing, the run stops at startup with an error naming it.

## Run with Docker

Requires Docker (Docker Desktop on macOS and Windows).

```bash
npm run test:docker
```

This builds the image from the official Playwright base image and runs the full suite in a container. The report and failure artifacts are written to `playwright-report/` and `test-results/` on your machine. Open the report with `npx playwright show-report`.

The `.env` file is passed in at run time and is never baked into the image: `.dockerignore` excludes it from the build, and `docker-compose.yml` supplies it when the container starts.

## CI (GitHub Actions)

Three workflows run the same suite in different ways. Only the first runs automatically.

| Workflow                        | File                       | Runs on                                       | How it runs the tests                                                                                             |
| ------------------------------- | -------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Playwright (runner)             | `playwright-runner.yml`    | Pull requests to main, push to `main`, manual | Directly on the GitHub Ubuntu runner: Node setup, `npm ci`, browser install, lint, format check, smoke tests only |
| Playwright (job container)      | `playwright-container.yml` | Manual only                                   | The job runs inside the official Playwright image, so no browser install step                                     |
| Playwright (compose)            | `playwright-compose.yml`   | Manual only                                   | Builds this repo's Dockerfile and runs `docker compose`, the same way as `npm run test:docker`                    |
| Playwright (nightly full suite) | `playwright-nightly.yml`   | Daily at 21:00 UTC, manual                    | Same setup as the runner workflow, but runs the full suite                                                        |

**Tags:** tests are tagged `@smoke` (critical checks, run on every push and pull request)
or `@regression` (everything else). The nightly workflow runs all of them.

**Branch protection:** `main` requires a pull request and a passing `smoke-and-lint` check
before merging.

**Why the runner workflow is the main one:** run times were close and varied too much
between runs to rank them, so I picked the simplest setup, with the fewest moving parts
and no CI-only workarounds. The other two are kept as working examples. The full
comparison is in [docs/playwright-vs-webdriverio.md](docs/playwright-vs-webdriverio.md).

**Configuration** (repository settings, under Settings, then Secrets and variables, then Actions):

- Variable: `BASE_URL`, `API_URL`
- Secrets: `USER_EMAIL`, `USER_PASSWORD`

The same names as in `.env.example`. If one is missing, the run stops at startup with
an error naming it.

**Running a workflow manually:** open the Actions tab, choose the workflow, then
Run workflow.

**Artifacts:** every run uploads the HTML report and the failure artifacts (screenshots,
traces, videos) as `playwright-artifacts` (`-container` and `-compose` suffixes for the other two), kept for 7 days. Download
the artifact from the bottom of the run page and open the report with
`npx playwright show-report <folder>`.

**Retries:** CI retries a failed test once. A test that only passes on retry is reported
as flaky and should be investigated.

The UI login tests are skipped on CI because the site puts bot verification in front of the login page. Everything else logs in through the API, which works from CI.

## Scripts

- `npm run lint`: checks the code with ESLint (including Playwright-specific rules)
- `npm run lint:fix`: lets ESLint fix what it can automatically
- `npm run format`: rewrites files with Prettier
- `npm run format:check`: fails if any file isn't formatted, without changing anything
- `npm run verify`: runs lint, format check and the tests in one go
- `npm run test:docker`: runs the suite in a container with Docker Compose
- `npm run test:smoke`: runs only the tests tagged `@smoke`
- `npm run test:regression`: runs only the tests tagged `@regression`
- `npx playwright test --project=api`: runs only the API tests

To see which tests a filter selects without running them, add `--list`
(the `--` passes the flag through npm to Playwright):

```bash
npm run test:smoke -- --list or
npx playwright test --list --grep @smoke
```

## Project structure

- `pages/`: page objects (`BasePage` with shared helpers, one class per page)
- `tests/`: test specs
- `config/`: environment configuration, validated at startup
- `Dockerfile` and `docker-compose.yml`: containerized test run
- `docs/`: notes, including [Playwright vs WebdriverIO](docs/playwright-vs-webdriverio.md)
- `components/`: reusable UI parts that appear on several pages (the navbar), composed into pages instead of inherited
- `tests/fixtures.js`: custom fixtures (page objects, a page logged in through the API, a cart created through the API)
- `api/`: API client (`ShopApi`) used by the fixtures and the API tests
- `tests/api/`: API-only tests, which run once in their own `api` project and need no browser
