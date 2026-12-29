import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const BASE_URL = 'https://www.saucedemo.com/';
const DEMO_PASSWORD = 'secret_sauce'; // Public fixture shown by Sauce Demo.
let browser;

before(async () => {
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
});

async function withFreshPage(name, run) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  try {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await run(page);
  } catch (error) {
    await mkdir('artifacts', { recursive: true });
    await page.screenshot({ path: `artifacts/${name}.png`, fullPage: true }).catch(() => {});
    throw error;
  } finally {
    await context.close();
  }
}

async function login(page, username, password) {
  await page.getByPlaceholder('Username', { exact: true }).fill(username);
  await page.getByPlaceholder('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
}

async function expectRejected(page, expectedMessage) {
  const alert = page.getByRole('alert');
  await alert.waitFor({ state: 'visible' });
  const actualMessage = (await alert.innerText()).trim();
  assert.equal(actualMessage, expectedMessage, 'The displayed login error must match');
  assert.equal(new URL(page.url()).pathname, '/', 'Rejected login must remain on the login page');
  assert.equal(await page.getByRole('button', { name: 'Login', exact: true }).isVisible(), true);
}

test('standard_user logs in and sees products', async () => {
  await withFreshPage('standard-user', async (page) => {
    await login(page, 'standard_user', DEMO_PASSWORD);
    await page.getByText('Products', { exact: true }).waitFor({ state: 'visible' });
    assert.equal(await page.getByRole('button', { name: 'Open Menu' }).isVisible(), true);
    assert.equal(await page.getByRole('button', { name: 'View details for Sauce Labs Backpack' }).first().isVisible(), true);
    assert.equal(await page.getByRole('alert').count(), 0);
  });
});

test('locked_out_user is refused with the correct message', async () => {
  await withFreshPage('locked-out-user', async (page) => {
    await login(page, 'locked_out_user', DEMO_PASSWORD);
    await expectRejected(page, 'Epic sadface: Sorry, this user has been locked out.');
  });
});

test('wrong password is refused with the correct message', async () => {
  await withFreshPage('wrong-password', async (page) => {
    await login(page, 'standard_user', 'invalid_test_password');
    await expectRejected(page, 'Epic sadface: Username and password do not match any user in this service');
  });
});
