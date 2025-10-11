const { test, expect } = require('@playwright/test');
const HomePage = require('../../pages/HomePage');
const TestData = require('../data/TestData');
const Helper = require('../utils/Helper');

test.describe('Form Automation Tests', () => {
    let homePage;
    let page;
    let browser;

    test.beforeEach(async ({ page: testPage, browser: testBrowser }) => {
        page = testPage;
        browser = testBrowser;
        homePage = new HomePage(page);
        await homePage.navigate();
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
        
        // Add assertions based on the form submission response
        // For example:
        // await expect(page.locator('#success-message')).toBeVisible();
    });

    test('should validate form fields with random data', async () => {
        const randomEmail = Helper.getRandomEmail();
        await homePage.fillEmail(randomEmail);
        await homePage.fillName(Helper.getRandomString(10));
        await homePage.submitForm();
        
        // Add assertions for validation messages
        const errorMessages = TestData.getErrorMessages();
        // await expect(page.locator('#phone-error')).toHaveText(errorMessages.requiredField);
    });
});