# Sauce Demo login regression tests

Optional Task 6 for the Shramii QA assessment. This small suite uses Playwright with Node's built-in test runner and tests the public practice site only.

## Requirements

* Node.js 20 or later and npm
* Internet access to `https://www.saucedemo.com/` and the Playwright browser download

## Run locally

From the project folder:

```bash
npm install
npx playwright install chromium
npm test
```

On Linux, if Chromium reports missing system dependencies, run `npx playwright install --with-deps chromium` (may require administrator access). Windows and macOS generally do not need this step.

## Coverage

|Case|Check|
|-|-|
|Valid standard user|Products page and product controls appear; no login error.|
|Locked-out user|Login is refused and the exact message is `Epic sadface: Sorry, this user has been locked out.`|
|Wrong password|Login is refused and the exact message is `Epic sadface: Username and password do not match any user in this service`.|

Each test starts in a fresh isolated browser context. The suite runs three ordinary login attempts sequentially. There are no fixed sleeps, retries, load tests, attacks, or real credentials. It uses the public sample password from the practice site and a fabricated wrong password. A failed test saves a screenshot in `artifacts/` and exits nonzero.

## Verification status

Automated tests were executed successfully on 29 December 2026 using Windows and Playwright Chromium 151.0.7922.34. All three test cases passed, with zero failures or skipped tests. Total execution time was approximately 7.23 seconds. ChatGPT was used to assist with writing and reviewing the automation code.

## Notes

The login page and product labels are the observed UI contract. If Sauce Demo changes its UI or messages, update the locators/assertions after confirming the intended behavior. No Shramii website or system is involved.

