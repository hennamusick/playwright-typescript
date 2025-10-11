const { test, expect } = require('@playwright/test');
const HomePage = require('../pages/HomePage');

test.describe('Form Automation Tests', () => {
    let homePage;
    let page;

    test.beforeEach(async ({ page: testPage }) => {
        page = testPage;
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test.afterEach(async () => {
        if (page) {
            await page.close();
        }
    });

    test('should fill and submit the form', async () => {
        await homePage.fillName('John Doe');
        await homePage.fillEmail('john.doe@example.com');
        await homePage.fillPhone('1234567890');
        await homePage.fillAddress('123 Test Street');
        await homePage.selectGender('male');
        await homePage.selectCountry('USA');
        await homePage.selectColor('blue');
        await homePage.setDate('2025-10-05');
        await homePage.submitForm();
        
        // Add assertions based on the form submission response
        // For example:
        // await expect(page.locator('#success-message')).toBeVisible();
    });

    test('should validate form fields', async () => {
        await homePage.submitForm();
        
        // Add assertions for validation messages
        // For example:
        // await expect(page.locator('#name-error')).toBeVisible();
        // await expect(page.locator('#email-error')).toBeVisible();
    });
});