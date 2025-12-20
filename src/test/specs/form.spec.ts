import { Browser, Page, test, expect } from '@playwright/test';
import HomePage from '../../main/pages/HomePage';
import TestData from '../data/TestData';
import Helper from '../utils/Helper';
import Waits from '../utils/Waits';

test.describe('Form Automation Tests', () => {
    let homePage: HomePage;
    let page: Page;
    let browser: Browser;

    test.beforeEach(async ({ page: testPage, browser: testBrowser }) => {
        page = testPage;
        browser = testBrowser;
        homePage = new HomePage(page);
        await homePage.navigate();
        await Waits.waitForVisibleSelector(page, '#name');
        // Submit button readiness check is not required here; we'll click when needed.
    });

    test.afterAll(async () => {
        if (browser) {
            await browser.close();
        }
    });

    test.afterEach(async () => {
        if (page) {
            await Helper.takeScreenshot(page, 'form-test');
            await page.close();
        }
    });

    test('should fill and submit the form with valid data', async () => {
        const userData = TestData.getUserData();

        await homePage.fillName(userData.name);
        await homePage.fillEmail(userData.email);
        await homePage.fillPhone(userData.phone);
        await homePage.fillAddress(userData.address);
        await homePage.selectGender(userData.gender);
        await homePage.selectCountry(userData.country);
        await homePage.selectColor(userData.color);
        await homePage.setDate(userData.date);
        await homePage.submitForm();

        // Verify form fields were filled correctly
        await expect(page.locator('#name')).toHaveValue(userData.name);
        await expect(page.locator('#email')).toHaveValue(userData.email);
        await expect(page.locator('#phone')).toHaveValue(userData.phone);
        await expect(page.locator('#textarea')).toHaveValue(userData.address);
    });

    test('should validate form fields with random data', async () => {
        const randomEmail = Helper.getRandomEmail();
        const randomName = Helper.getRandomString(10);
        
        await homePage.fillEmail(randomEmail);
        await homePage.fillName(randomName);
        await homePage.submitForm();

        // Verify random data was entered
        await expect(page.locator('#email')).toHaveValue(randomEmail);
        await expect(page.locator('#name')).toHaveValue(randomName);
    });
});