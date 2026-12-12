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
