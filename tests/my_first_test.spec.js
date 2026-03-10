const {test, expect} = require('@playwright/test') // add various madules into this scrip

// import{test, expect} from  '@playwright/test' // also can write like this.

// syntax

test('my first test', async ({page}) =>
{
    await page.goto('https://google.com')
    await expect(page).toHaveTitle('Google')

})