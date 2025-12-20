import { Browser, Page, test, expect } from '@playwright/test';
import AlertsPage from '../../main/pages/AlertsPage';
import Helper from '../utils/Helper';
import Waits from '../utils/Waits';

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
            // Cleanup any persistent dialog listeners added during tests
            page.removeAllListeners('dialog');
            await Helper.takeScreenshot(page, 'alerts-test');
            await page.close();
        }
    });

    test('@smoke @regression @p1 should handle simple alert', async () => {
        let dialogHandled = false;

        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('alert');
            expect(dialog.message()).toBeTruthy();
            await dialog.accept();
            dialogHandled = true;
        });

        await alertsPage.clickSimpleAlert();
        await Waits.waitForCondition(() => dialogHandled, Waits.short);
    });

    test('@smoke @regression @p1 should accept confirmation alert', async () => {
        let dialogMessage = '';
        
        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('confirm');
            dialogMessage = dialog.message();
            await dialog.accept();
        });

        await alertsPage.clickConfirmationAlert();
        await Waits.waitForCondition(() => dialogMessage.length > 0, Waits.short);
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
        await Waits.waitForCondition(() => dialogMessage.length > 0, Waits.short);
        expect(dialogMessage).toBeTruthy();
    });

    test('@regression @p2 should handle prompt alert with text input', async () => {
        const inputText = 'Harry Potter';
        let promptHandled = false;
        
        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('prompt');
            expect(dialog.message()).toBeTruthy();
            await dialog.accept(inputText);
            promptHandled = true;
        });

        await alertsPage.clickPromptAlert();

        await Waits.waitForCondition(() => promptHandled, Waits.short);
        await Waits.waitForCondition(() => alertsPage.isPromptResultVisible(), Waits.long);
        
        const resultText = await alertsPage.getPromptResultText();
        expect(resultText).toContain('Harry Potter');
    });

    test('@regression @p3 should dismiss prompt alert', async () => {
        let promptDismissed = false;

        page.once('dialog', async dialog => {
            expect(dialog.type()).toBe('prompt');
            await dialog.dismiss();
            promptDismissed = true;
        });

        await alertsPage.clickPromptAlert();
        await Waits.waitForCondition(() => promptDismissed, Waits.short);
    });

    test('@smoke @regression @p2 should open new tab', async ({ context }) => {
        const pagePromise = context.waitForEvent('page');
        
        await alertsPage.clickNewTab();
        
        const newPage = await pagePromise;
        await newPage.waitForLoadState('domcontentloaded');
        await Waits.waitForCondition(() => newPage.url().length > 0 && newPage.url() !== 'about:blank', Waits.extraLong);
        
        expect(newPage).toBeTruthy();
        expect(newPage.url()).toBeTruthy();
        
        await newPage.close();
    });

    test('@regression @p3 should open popup window', async ({ context }) => {
        const popupPromise = context.waitForEvent('page');
        
        await alertsPage.clickPopupWindows();
        
        const popup = await popupPromise;
        await popup.waitForLoadState('domcontentloaded');
        await Waits.waitForCondition(() => popup.url().length > 0 && popup.url() !== 'about:blank', Waits.extraLong);
        
        expect(popup).toBeTruthy();
        expect(popup.url()).toBeTruthy();
        
        await popup.close();
    });

    test('@regression @p3 should handle multiple alerts in sequence', async () => {
        let simpleHandled = false;
        page.once('dialog', async dialog => {
            await dialog.accept();
            simpleHandled = true;
        });
        await alertsPage.clickSimpleAlert();
        await Waits.waitForCondition(() => simpleHandled, Waits.short);

        let confirmHandled = false;
        page.once('dialog', async dialog => {
            await dialog.accept();
            confirmHandled = true;
        });
        await alertsPage.clickConfirmationAlert();
        await Waits.waitForCondition(() => confirmHandled, Waits.short);

        let promptHandled = false;
        page.once('dialog', async dialog => {
            await dialog.accept('Test User');
            promptHandled = true;
        });
        await alertsPage.clickPromptAlert();
        await Waits.waitForCondition(() => promptHandled, Waits.short);
    });

    test('@regression @p3 should verify alert dialog types', async () => {
        const dialogTypes: string[] = [];

        page.on('dialog', async dialog => {
            dialogTypes.push(dialog.type());
            await dialog.accept();
        });

        await alertsPage.clickSimpleAlert();
        await alertsPage.clickConfirmationAlert();
        await alertsPage.clickPromptAlert();

        await Waits.waitForCondition(() => dialogTypes.length === 3, Waits.medium);

        expect(dialogTypes).toContain('alert');
        expect(dialogTypes).toContain('confirm');
        expect(dialogTypes).toContain('prompt');
    });
});
