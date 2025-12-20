import { Locator, Page } from '@playwright/test';

/**
 * Common helper functions for test automation
 */
class Helper {
    static async waitForElement(page: Page, selector: string, timeout: number = 5000): Promise<Locator> {
        const element = page.locator(selector);
        await element.waitFor({ state: 'visible', timeout });
        return element;
    }

    static async takeScreenshot(page: Page, name: string): Promise<void> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        await page.screenshot({
            path: `./screenshots/${name}-${timestamp}.png`,
            fullPage: true
        });
    }

    static getRandomString(length: number = 8): string {
        return Math.random().toString(36).substring(2, length + 2);
    }

    static getRandomEmail(): string {
        return `test.${this.getRandomString()}@example.com`;
    }

    static async clearAndType(page: Page, selector: string, text: string): Promise<void> {
        const element = page.locator(selector);
        await element.clear();
        await element.type(text);
    }
}

export default Helper;