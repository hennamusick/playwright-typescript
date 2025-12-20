import { Locator, Page } from '@playwright/test';
import BasePage from './BasePage';

class HomePage extends BasePage {
    private nameInput: Locator;
    private emailInput: Locator;
    private phoneInput: Locator;
    private addressTextArea: Locator;
    private maleRadio: Locator;
    private femaleRadio: Locator;
    private submitButton: Locator;
    private countryDropdown: Locator;
    private colorDropdown: Locator;
    private datePickerInput: Locator;

    constructor(page: Page) {
        super(page);
        this.nameInput = page.locator('#name');
        this.emailInput = page.locator('#email');
        this.phoneInput = page.locator('#phone');
        this.addressTextArea = page.locator('#textarea');
        this.maleRadio = page.locator('#male');
        this.femaleRadio = page.locator('#female');
        // Narrow to the contact form: select submit inside the form that contains the name/email/phone fields
        this.submitButton = page.locator(
            'form:has(#name):has(#email):has(#phone) >> :is(button[type="submit"], input[type="submit"], button:has-text("Submit"))'
        );
        this.countryDropdown = page.locator('#country');
        this.colorDropdown = page.locator('#colors');
        this.datePickerInput = page.locator('#datepicker');
    }

    async fillName(name: string): Promise<void> {
        await this.nameInput.fill(name);
    }

    async fillEmail(email: string): Promise<void> {
        await this.emailInput.fill(email);
    }

    async fillPhone(phone: string): Promise<void> {
        await this.phoneInput.fill(phone);
    }

    async fillAddress(address: string): Promise<void> {
        await this.addressTextArea.fill(address);
    }

    async selectGender(gender: string): Promise<void> {
        const normalizedGender = gender.toLowerCase();
        if (normalizedGender === 'male') {
            await this.maleRadio.click();
        } else if (normalizedGender === 'female') {
            await this.femaleRadio.click();
        }
    }

    async selectCountry(country: string): Promise<void> {
        const options = await this.countryDropdown.locator('option').all();
        for (const option of options) {
            const label = (await option.textContent())?.trim() ?? '';
            const value = await option.getAttribute('value');
            if (label.length === 0 && (!value || value.length === 0)) continue;
            if (label.toLowerCase() === country.toLowerCase() || (value && value.toLowerCase() === country.toLowerCase())) {
                await option.click();
                return;
            }
        }

        // Fallback: click the first non-empty option
        for (const option of options) {
            const label = (await option.textContent())?.trim() ?? '';
            const value = await option.getAttribute('value');
            if (label.length > 0 || (value && value.length > 0)) {
                await option.click();
                return;
            }
        }
    }

    async selectColor(color: string): Promise<void> {
        const options = await this.colorDropdown.locator('option').all();
        for (const option of options) {
            const label = (await option.textContent())?.trim() ?? '';
            const value = await option.getAttribute('value');
            if (label.length === 0 && (!value || value.length === 0)) continue;
            if (label.toLowerCase() === color.toLowerCase() || (value && value.toLowerCase() === color.toLowerCase())) {
                await option.click();
                return;
            }
        }

        for (const option of options) {
            const label = (await option.textContent())?.trim() ?? '';
            const value = await option.getAttribute('value');
            if (label.length > 0 || (value && value.length > 0)) {
                await option.click();
                return;
            }
        }
    }

    async setDate(date: string): Promise<void> {
        await this.datePickerInput.fill(date);
    }

    async submitForm(): Promise<void> {
        await this.submitButton.click();
    }

    getSubmitButton(): Locator {
        return this.submitButton;
    }
}

export default HomePage;