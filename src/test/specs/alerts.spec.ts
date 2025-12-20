import { Browser, Page, test, expect } from '@playwright/test';
import AlertsPage from '../../main/pages/AlertsPage';
import Helper from '../utils/Helper';

test.describe('Alerts & Popups Tests', () => {
    let alertsPage: AlertsPage;
    let page: Page;
    let browser: Browser;

    test.beforeEach(async ({ page: testPage, browser: testBrowser }) => {
        page = testPage;
        browser = testBrowser;
        alertsPage = new AlertsPage(page);
        await alertsPage.navigate();
    });

    test.afterAll(async () => {
        if (browser) {
            await browser.close();
        }
    });

    test.afterEach(async () => {
        if (page) {
            await Helper.takeScreenshot(page, 'alerts-test');
            await page.close();
        }
    });

    test('@smoke @regression @p1 should handle simple alert', async () => {
        // Setup dialog listener before triggering the alert
        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('alert');
            expect(dialog.message()).toBeTruthy();
            await dialog.accept();
        });

        await alertsPage.clickSimpleAlert();
        
        // Wait briefly to ensure dialog was handled
        await page.waitForTimeout(500);
    });

    test('@smoke @regression @p1 should accept confirmation alert', async () => {
        let dialogMessage = '';
        
        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('confirm');
            dialogMessage = dialog.message();
            await dialog.accept();
        });

        await alertsPage.clickConfirmationAlert();
        
        // Wait briefly to ensure dialog was handled
        await page.waitForTimeout(500);
        expect(dialogMessage).toBeTruthy();
    });

    test('@regression @p2 should dismiss confirmation alert', async () => {
        let dialogMessage = '';
        
        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('confirm');
            dialogMessage = dialog.message();
            await dialog.dismiss();
        });

        await alertsPage.clickConfirmationAlert();
        
        // Wait briefly to ensure dialog was handled
        await page.waitForTimeout(500);
        expect(dialogMessage).toBeTruthy();
    });

    test('@regression @p2 should handle prompt alert with text input', async () => {
        const inputText = 'Harry Potter';
        
        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('prompt');
            expect(dialog.message()).toBeTruthy();
            await dialog.accept(inputText);
        });

        await alertsPage.clickPromptAlert();
        
        // Wait for result to be displayed
        await page.waitForTimeout(1000);
        
        // Verify the result text is displayed
        const isVisible = await alertsPage.isPromptResultVisible();
        expect(isVisible).toBeTruthy();
        
        const resultText = await alertsPage.getPromptResultText();
        expect(resultText).toContain('Harry Potter');
    });

    test('@regression @p3 should dismiss prompt alert', async () => {
        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('prompt');
            await dialog.dismiss();
        });

        await alertsPage.clickPromptAlert();
        
        // Wait briefly to ensure dialog was handled
        await page.waitForTimeout(500);
    });

    test('@smoke @regression @p2 should open new tab', async ({ context }) => {
        // Listen for new page (tab) to open
        const pagePromise = context.waitForEvent('page');
        
        await alertsPage.clickNewTab();
        
        const newPage = await pagePromise;
        await newPage.waitForLoadState();
        
        // Verify new tab opened
        expect(newPage).toBeTruthy();
        expect(newPage.url()).toBeTruthy();
        
        // Close the new tab
        await newPage.close();
    });

    test('@regression @p3 should open popup window', async ({ context }) => {
        // Listen for new popup window to open
        const popupPromise = context.waitForEvent('page');
        
        await alertsPage.clickPopupWindows();
        
        const popup = await popupPromise;
        await popup.waitForLoadState();
        
        // Verify popup opened
        expect(popup).toBeTruthy();
        expect(popup.url()).toBeTruthy();
        
        // Close the popup
        await popup.close();
    });

    test('@regression @p3 should handle multiple alerts in sequence', async () => {
        // Handle simple alert
        page.once('dialog', async dialog => {
            await dialog.accept();
        });
        await alertsPage.clickSimpleAlert();
        await page.waitForTimeout(500);

        // Handle confirmation alert
        page.once('dialog', async dialog => {
            await dialog.accept();
        });
        await alertsPage.clickConfirmationAlert();
        await page.waitForTimeout(500);

        // Handle prompt alert
        page.once('dialog', async dialog => {
            await dialog.accept('Test User');
        });
        await alertsPage.clickPromptAlert();
        await page.waitForTimeout(500);
    });

    test('@regression @p3 should verify alert dialog types', async () => {
        const dialogTypes: string[] = [];

        // Collect dialog types
        page.on('dialog', async dialog => {
            dialogTypes.push(dialog.type());
            await dialog.accept();
        });

        await alertsPage.clickSimpleAlert();
        await page.waitForTimeout(500);

        await alertsPage.clickConfirmationAlert();
        await page.waitForTimeout(500);

        await alertsPage.clickPromptAlert();
        await page.waitForTimeout(500);

        // Verify we captured all three dialog types
        expect(dialogTypes).toContain('alert');
        expect(dialogTypes).toContain('confirm');
        expect(dialogTypes).toContain('prompt');
    });
});
