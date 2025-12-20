import { Locator, Page } from '@playwright/test';
import BasePage from './BasePage';

class AlertsPage extends BasePage {
    private simpleAlertButton: Locator;
    private confirmationAlertButton: Locator;
    private promptAlertButton: Locator;
    private newTabButton: Locator;
    private popupWindowsButton: Locator;
    private promptResultText: Locator;

    constructor(page: Page) {
        super(page);
        this.simpleAlertButton = page.getByRole('button', { name: 'Simple Alert' });
        this.confirmationAlertButton = page.getByRole('button', { name: 'Confirmation Alert' });
        this.promptAlertButton = page.getByRole('button', { name: 'Prompt Alert' });
        this.newTabButton = page.getByRole('button', { name: 'New Tab' });
        this.popupWindowsButton = page.getByRole('button', { name: 'Popup Windows' });
        this.promptResultText = page.locator('text=Hello Harry Potter! How are you today?');
    }

    async clickSimpleAlert(): Promise<void> {
        await this.simpleAlertButton.click();
    }

    async clickConfirmationAlert(): Promise<void> {
        await this.confirmationAlertButton.click();
    }

    async clickPromptAlert(): Promise<void> {
        await this.promptAlertButton.click();
    }

    async clickNewTab(): Promise<void> {
        await this.newTabButton.click();
    }

    async clickPopupWindows(): Promise<void> {
        await this.popupWindowsButton.click();
    }

    async isPromptResultVisible(): Promise<boolean> {
        return await this.promptResultText.isVisible();
    }

    async getPromptResultText(): Promise<string> {
        return await this.promptResultText.textContent() || '';
    }
}

export default AlertsPage;
