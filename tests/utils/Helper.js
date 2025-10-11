const { expect } = require('@playwright/test');

/**
 * Common helper functions for test automation
 */
class Helper {
    /**
     * Wait for element to be visible and clickable
     * @param {Page} page - Playwright page object
     * @param {string} selector - Element selector
     */
    static async waitForElement(page, selector, timeout = 5000) {
        const element = page.locator(selector);
        await element.waitFor({ state: 'visible', timeout });
        return element;
    }

    /**
     * Take screenshot with timestamp
     * @param {Page} page - Playwright page object
     * @param {string} name - Screenshot name
     */
    static async takeScreenshot(page, name) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        await page.screenshot({ 
            path: `./screenshots/${name}-${timestamp}.png`,
            fullPage: true 
        });
    }

    /**
     * Get random string
     * @param {number} length - Length of random string
     * @returns {string} Random string
     */
    static getRandomString(length = 8) {
        return Math.random().toString(36).substring(2, length + 2);
    }

    /**
     * Get random email
     * @returns {string} Random email address
     */
    static getRandomEmail() {
        return `test.${this.getRandomString()}@example.com`;
    }

    /**
     * Clear and type text
     * @param {Page} page - Playwright page object
     * @param {string} selector - Element selector
     * @param {string} text - Text to type
     */
    static async clearAndType(page, selector, text) {
        const element = page.locator(selector);
        await element.clear();
        await element.type(text);
    }
}

module.exports = Helper;