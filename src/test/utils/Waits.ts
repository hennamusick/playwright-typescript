import { Locator, Page } from '@playwright/test';

export type FluentWaitOptions = {
    timeout?: number;
    interval?: number;
    message?: string;
};

class Waits {
    static readonly short: Readonly<FluentWaitOptions> = { timeout: 2000, interval: 100 };
    static readonly medium: Readonly<FluentWaitOptions> = { timeout: 3000, interval: 100 };
    static readonly long: Readonly<FluentWaitOptions> = { timeout: 4000, interval: 200 };
    static readonly extraLong: Readonly<FluentWaitOptions> = { timeout: 8000, interval: 200 };

    static async waitForVisible(locator: Locator, timeout: number = 5000): Promise<Locator> {
        await locator.waitFor({ state: 'visible', timeout });
        return locator;
    }

    static async waitForVisibleSelector(page: Page, selector: string, timeout: number = 5000): Promise<Locator> {
        const locator = page.locator(selector);
        await locator.waitFor({ state: 'visible', timeout });
        return locator;
    }

    static async waitForEnabled(locator: Locator, options: FluentWaitOptions = {}): Promise<Locator> {
        const timeout = options.timeout ?? 5000;
        const interval = options.interval ?? 200;
        const message = options.message ?? 'Locator not enabled in time';
        await Waits.fluentWait(() => locator.isEnabled(), { timeout, interval, message });
        return locator;
    }

    static async waitForVisibleAndEnabled(locator: Locator, options: FluentWaitOptions = {}): Promise<Locator> {
        const timeout = options.timeout ?? 5000;
        const interval = options.interval ?? 200;
        const message = options.message ?? 'Locator not visible and enabled in time';
        await locator.waitFor({ state: 'visible', timeout });
        await Waits.fluentWait(async () => (await locator.isVisible()) && (await locator.isEnabled()), { timeout, interval, message });
        return locator;
    }

    static async waitForCondition(condition: () => Promise<boolean> | boolean, options: FluentWaitOptions = {}): Promise<void> {
        const timeout = options.timeout ?? 5000;
        const interval = options.interval ?? 200;
        const message = options.message ?? 'Condition not satisfied in time';
        await Waits.fluentWait(condition, { timeout, interval, message });
    }

    static async fluentWait<T>(condition: () => Promise<T | boolean> | T | boolean, options: FluentWaitOptions = {}): Promise<T | boolean> {
        const timeout = options.timeout ?? 5000;
        const interval = options.interval ?? 200;
        const deadline = Date.now() + timeout;
        let lastError: unknown;

        while (Date.now() <= deadline) {
            try {
                const result = await condition();
                if (result) {
                    return result;
                }
            } catch (error) {
                lastError = error;
            }
            await new Promise(resolve => setTimeout(resolve, interval));
        }

        const message = options.message ?? `Condition not met within ${timeout}ms`;
        if (lastError) {
            throw new Error(`${message}. Last error: ${String(lastError)}`);
        }
        throw new Error(message);
    }
}

export default Waits;
