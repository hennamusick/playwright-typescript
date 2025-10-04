const { expect } = require('@playwright/test');

class BasePage {
    constructor(page) {
        this.page = page;
    }

    async navigate() {
        await this.page.goto('/');
    }

    async getTitle() {
        return await this.page.title();
    }
}

module.exports = BasePage;