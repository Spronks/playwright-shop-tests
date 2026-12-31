# playwright-shop-tests

A test automation framework built from scratch with Playwright, running against
the public demo app [Practice Software Testing](https://practicesoftwaretesting.com).

What it demonstrates:

- Page objects plus a navbar component (composition instead of inheritance)
- Custom fixtures: a page logged in through the API, a cart created through the API
- API-only tests with a small client class, in their own Playwright project
- Smoke and regression tags: smoke on every pull request and push, the full suite nightly
- Docker, and three CI approaches compared (runner, job container, compose)
- Branch protection, ESLint and Prettier
- Notes comparing Playwright with WebdriverIO

## Goals

- Learn Playwright's fundamentals and compare it with my WebdriverIO experience.
- Build a framework I can explain and defend: structure, config, reporting, Docker and CI.

## Setup

Developed and tested on Node.js 26.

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
   - `API_URL`: the API behind the app (`https://api.practicesoftwaretesting.com`)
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
npm run test:smoke -- --list
```

or call Playwright directly:

```bash
npx playwright test --list --grep @smoke
```

## Project structure

```text
.
├── tests/
│   ├── *.spec.js          UI tests
│   ├── fixtures.js        custom fixtures (page objects, API-logged-in page, API-created cart)
│   └── api/               API-only tests, run once in their own `api` project
├── pages/                 page objects (BasePage plus one class per page)
├── components/            reusable UI parts used on several pages (the navbar)
├── api/                   ShopApi client used by the fixtures and the API tests
├── config/                environment config, validated at startup
├── .github/workflows/     CI workflows
├── docs/                  notes, including the Playwright vs WebdriverIO comparison
├── Dockerfile
└── docker-compose.yml
```

How the layers fit together:

```mermaid
flowchart TD
  UI[UI specs] --> F[fixtures.js]
  APIS[API specs] --> C[ShopApi client]
  F --> PO[Page objects and components]
  F --> C
  PO --> B[Browser tab]
  B --> APP[Web app]
  APP --> BE[API]
  C --> BE
```

## CI (GitHub Actions)

Four workflows run the same suite in different ways. The runner workflow runs on every pull
request and push to `main`, the nightly workflow runs on a schedule, and the other two are manual.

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

**Known limitation:** the UI login tests are skipped on CI because the site puts bot
verification in front of the login page. Everything else logs in through the API, which
works from CI.

<details>
<summary>Configuration, artifacts and retries</summary>

**Configuration** (repository settings, under Settings, then Secrets and variables, then Actions):

- Variables: `BASE_URL`, `API_URL`
- Secrets: `USER_EMAIL`, `USER_PASSWORD`

The same names as in `.env.example`. If one is missing, the run stops at startup with
an error naming it.

**Running a workflow manually:** open the Actions tab, choose the workflow, then Run workflow.

**Artifacts:** every run uploads the HTML report and the failure artifacts (screenshots,
traces, videos) as `playwright-artifacts` (the other workflows add the suffixes `-nightly`,
`-container` and `-compose`), kept for 7 days. Download the artifact from the bottom of the
run page and open the report with `npx playwright show-report <folder>`.

**Retries:** CI retries a failed test once. A test that only passes on retry is reported
as flaky and should be investigated.

</details>

## Why Playwright

- I chose Playwright for its wide industry adoption and for features that cover a lot out of the box: a built-in test runner, auto-waiting, and the trace viewer.
- The trade-off is that Playwright runs its own patched browser builds, which can differ from what users have installed. It can't drive real Safari or real iOS devices, and its support for cloud grids like BrowserStack and Sauce Labs is more limited than WebdriverIO's.
- I would choose WebdriverIO instead for native mobile testing via Appium, for requirements to test on real Safari or real devices, or for a team with a large existing WebdriverIO suite.
