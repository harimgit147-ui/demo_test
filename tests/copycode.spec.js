import { test, expect } from "@playwright/test";
import registrationData from "./copycode.json";
test("Verify Inner Engineering registration form", async ({ browser }) => {
    test.setTimeout(120000);
    const userData = registrationData[0]; // take first user from JSON
    // Basic Auth for UAT
    const context = await browser.newContext({
        httpCredentials: {
            username: "admin",
            password: "isha123"
        }
    });
    const page = await context.newPage();
    // Open UAT page
    await page.goto(
        "https://uat.sadhguru.org/in/en/inner-engineering?country=IN",
        { waitUntil: "networkidle" }
    );
    console.log("Page Loaded:", await page.title());
    // Scroll to Enroll section
    await page.getByText("Enroll in the Program").scrollIntoViewIfNeeded();
    // Click Enroll / Register button
    const enrollBtn = page.getByRole('link', { name: /enroll|register|apply/i }).first();
    await expect(enrollBtn).toBeVisible({ timeout: 20000 });
    await enrollBtn.click();
    // Wait for form to load (same page)
    await page.waitForLoadState("networkidle").catch(() => { });
    await page.waitForSelector('#form-fname-input', { timeout: 30000 });
    // STEP 1
    await page.locator('#form-fname-input').fill(userData.firstName);
    console.log(`IE-- First name: ${userData.firstName}`);
    await page.locator('#form-lname-input').fill(userData.lastName);
    console.log(`IE-- Last name: ${userData.lastName}`);
    await page.locator('#form-email-input').fill(userData.email);
    console.log(`IE-- Email: ${userData.email}`);
    await page.getByPlaceholder("Phone Number *").fill(userData.phone);
    console.log(`IE-- Phone: ${userData.phone}`);
    await page.waitForTimeout(2000);
    // Check if country is auto-populated or needs selection
    const countryField = page.locator('#form-country');
    const isCountryDisabled = await countryField.isDisabled();
    console.log(`IE-- Country disabled: ${isCountryDisabled}`);
    if (!isCountryDisabled) {
        const countryValue = await countryField.inputValue();
        if (!countryValue) {
            await countryField.selectOption('IN');
            console.log(`IE-- Country selected: India`);
        } else {
            console.log(`IE-- Country already set: ${countryValue}`);
        }
    } else {
        console.log(`IE-- Country auto-populated (disabled)`);
    }
    // Don't click Enroll button - Step 2 fields might already be on the page
    // Scroll down to find Step 2 fields
    await page.evaluate(() => window.scrollBy(0, 800));
    await page.waitForTimeout(2000);
    // Check if Step 2 fields are visible now
    const step2Count = await page.locator('input[name="sPhone"]').count();
    console.log(`IE-- Step 2 fields found: ${step2Count}`);
    if (step2Count === 0) {
        const enrollButton = page.locator('button[data-test-id="step1-submit"]').last();
        await enrollButton.scrollIntoViewIfNeeded();
        console.log("Clicking Step 1 submit...");
        await page.pause();
        await Promise.all([
            page.waitForLoadState('networkidle'),   // wait for ajax to complete
            enrollButton.click()
        ]);
        console.log("Waiting for Step 2 to load...");
        await expect(page.locator('#fieldsPhone'))
            .toBeVisible({ timeout: 30000 });
        console.log("Step 2 form loaded");
    }


    //await page.waitForSelector('#fieldsPhone', { timeout: 30000 });
    console.log(`IE-- Step 2 form loaded`);
    // STEP 2
    await page.locator('#fieldsPhone').fill(userData.whatsappPhone);
    console.log(`IE-- WhatsApp Phone: ${userData.whatsappPhone}`);
    await page.waitForTimeout(50000);
    await page.locator('#fieldzip').fill(userData.postalCode);
    console.log(`IE-- Postal: ${userData.postalCode}`);
    const isStateDisabled = await page.locator('#form-state').isDisabled();
    if (!isStateDisabled) {
        await page.locator('#form-state').selectOption(userData.state);
        console.log(`IE-- State: ${userData.state}`);
    }
    const isCityDisabled = await page.locator('#fieldcity').isDisabled();
    if (!isCityDisabled) {
        await page.locator('#fieldcity').fill(userData.city);
        console.log(`IE-- city: ${userData.city}`);
    }
    await page.locator('#fieldaddress1').fill(userData.address);
    await page.locator('[data-test-id="medical-checkbox"]').click({ force: true });
    await page.locator('label:has-text("over 18")').click({ force: true });
    await page.locator('label:has-text("terms and conditions")').click({ force: true });
    await page.locator('button[data-test-id="step2-submit"]').click();
    console.log("Submitted registration form");
    // await page.goto('https://apitest.payu.in/public/#/');
    // Wait for network to be idle (important for Swagger UI)
    await page.waitForLoadState('networkidle');
    console.log('PayU Swagger page loaded successfully');
    await page.getByText('Net Banking').click();
    console.log("Net Banking Clicked");
    await page.waitForLoadState('networkidle');
    await page.locator('div').filter({ hasText: /^Test bank$/ }).first().click();
    await page.locator('#net-banking-list-TESTPGNB-pop').getByTestId('netbanking-proceed-btn-TESTPGNB').click();
    await page.waitForLoadState('networkidle');
    await page.getByRole('textbox', { name: 'Enter payu as username' }).click();
    await page.getByRole('textbox', { name: 'Enter payu as username' }).fill('payu');
    console.log("Submitted username");
    await page.getByRole('textbox', { name: 'Enter payu as password' }).click();
    await page.getByRole('textbox', { name: 'Enter payu as password' }).fill('payu');
    console.log("Submitted password");
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Simulate Success Response' }).click();
    await page.waitForURL('**/thankyou**', {
        waitUntil: 'commit',
        timeout: 60000
    });
    console.log('Redirected to:', page.url());


    // await page.waitForURL('https://uat.sadhguru.org/in/en/inner-engineering/register/thankyou', { timeout: 30000 });
    console.log("Redirected to Thank You page");
    console.log(`Registration flow executed for ${userData.firstName} ${userData.lastName}`);
});