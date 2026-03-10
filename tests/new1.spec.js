import { test, expect } from '@playwright/test';

test('Inner Engineering Register Flow', async ({ page }) => {

  await page.goto('https://isha.sadhguru.org/in/en/inner-engineering');

  await page.getByRole('link', { name: 'Register Now' }).first().click();

  await page.waitForSelector('#form-fname-input');

  await page.fill('#form-fname-input', 'hari');
  await page.fill('#form-lname-input', 'mitlapati');
  await page.fill('#form-email-input', 'harimitlapati@gmail.com');
  await page.fill('input[name="pPhone"]', '9000080000');

  await expect(page.locator('#form-fname-input')).toHaveValue(/hari/);
  await expect(page.locator('#form-lname-input')).toHaveValue(/mitlapati/);
  await expect(page.locator('#form-email-input')).toHaveValue(/harimitlapati/);


  await page.locator('[data-test-id="step1-submit"]').click();

  await page.waitForTimeout(10000);

  console.log("fname");
  
});