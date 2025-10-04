const BasePage = require('./BasePage');

class HomePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Locators
        this.nameInput = page.locator('#name');
        this.emailInput = page.locator('#email');
        this.phoneInput = page.locator('#phone');
        this.addressTextArea = page.locator('#textarea');
        this.maleRadio = page.locator('#male');
        this.femaleRadio = page.locator('#female');
        this.submitButton = page.locator('button[type="submit"]');
        this.countryDropdown = page.locator('#country');
        this.colorDropdown = page.locator('#colors');
        this.datePickerInput = page.locator('#datepicker');
    }

    async fillName(name) {
        await this.nameInput.fill(name);
    }

    async fillEmail(email) {
        await this.emailInput.fill(email);
    }

    async fillPhone(phone) {
        await this.phoneInput.fill(phone);
    }

    async fillAddress(address) {
        await this.addressTextArea.fill(address);
    }

    async selectGender(gender) {
        if (gender.toLowerCase() === 'male') {
            await this.maleRadio.click();
        } else if (gender.toLowerCase() === 'female') {
            await this.femaleRadio.click();
        }
    }

    async selectCountry(country) {
        await this.countryDropdown.selectOption(country);
    }

    async selectColor(color) {
        await this.colorDropdown.selectOption(color);
    }

    async setDate(date) {
        await this.datePickerInput.fill(date);
    }

    async submitForm() {
        await this.submitButton.click();
    }
}

module.exports = HomePage;