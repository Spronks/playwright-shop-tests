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

## Scripts

- `npm run lint`: checks the code with ESLint (including Playwright-specific rules)
- `npm run lint:fix`: lets ESLint fix what it can automatically
- `npm run format`: rewrites files with Prettier
- `npm run format:check`: fails if any file isn't formatted, without changing anything
- `npm run verify`: runs lint, format check and the tests in one go

## Project structure

- `pages/`: page objects (`BasePage` with shared helpers, one class per page)
- `tests/`: test specs
- `config/`: environment configuration, validated at startup
- `Dockerfile` and `docker-compose.yml`: containerized test run
- `docs/`: notes, including [Playwright vs WebdriverIO](docs/playwright-vs-webdriverio.md)
