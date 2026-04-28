import { Browser, Page, test, expect } from '@playwright/test';
import HomePage from '../../main/pages/HomePage';
import MCPClient from '../utils/MCPClient';
import LLMClient from '../utils/LLMClient';
import Helper from '../utils/Helper';
import Waits from '../utils/Waits';

test.describe('LLM-Assisted Functional Flow Tests', () => {
    let homePage: HomePage;
    let page: Page;
    let browser: Browser;

    test.beforeEach(async ({ page: testPage, browser: testBrowser }) => {
        page = testPage;
        browser = testBrowser;
        homePage = new HomePage(page);
        await homePage.navigate();
        await Waits.waitForVisibleSelector(page, '#name');
    });

    test.afterAll(async () => {
        if (browser) {
            await browser.close();
        }
    });

    test.afterEach(async () => {
        if (page) {
            await Helper.takeScreenshot(page, 'llm-flows-test');
            await page.close();
        }
    });

    test('@smoke @p1 should identify functional flows on the page using LLM + MCP', async () => {
        const mcpClient = new MCPClient(page);
        const llmClient = new LLMClient(mcpClient.getTools());

        const analysis = await llmClient.identifyFunctionalFlows();

        expect(analysis).toBeDefined();
        expect(analysis.flows.length).toBeGreaterThan(0);
        expect(analysis.pageTitle).toBeTruthy();
        expect(analysis.summary).toContain('flow');
        expect(analysis.analyzedAt).toBeTruthy();

        console.log(`\nPage analyzed: ${analysis.pageTitle}`);
        console.log(analysis.summary);
        for (const flow of analysis.flows) {
            console.log(`  [${flow.priority.toUpperCase()}] ${flow.name} (${flow.category})`);
            console.log(`    ${flow.description}`);
        }
    });

    test('@regression @p1 should identify and execute form submission flow via MCP page analysis', async () => {
        const mcpClient = new MCPClient(page);
        const llmClient = new LLMClient(mcpClient.getTools());
        const analysis = await llmClient.identifyFunctionalFlows();

        const formFlow = analysis.flows.find(f => f.id === 'flow-form-submit');
        expect(formFlow).toBeDefined();
        expect(formFlow!.category).toBe('form');
        expect(formFlow!.priority).toBe('high');
        expect(formFlow!.steps.length).toBeGreaterThan(0);

        // Execute the form submission flow identified by LLM + MCP analysis
        await homePage.fillName('LLM Test User');
        await homePage.fillEmail('llm.test@example.com');
        await homePage.fillPhone('9876543210');
        await homePage.fillAddress('42 LLM Avenue');
        await homePage.selectGender('male');
        await homePage.submitForm();

        await expect(page.locator('#name')).toHaveValue('LLM Test User');
        await expect(page.locator('#email')).toHaveValue('llm.test@example.com');
        await expect(page.locator('#phone')).toHaveValue('9876543210');
    });

    test('@regression @p2 should identify input validation flow via MCP page analysis', async () => {
        const mcpClient = new MCPClient(page);
        const llmClient = new LLMClient(mcpClient.getTools());
        const analysis = await llmClient.identifyFunctionalFlows();

        const validationFlow = analysis.flows.find(f => f.id === 'flow-validation');
        expect(validationFlow).toBeDefined();
        expect(validationFlow!.category).toBe('validation');
        expect(validationFlow!.priority).toBe('high');
        expect(validationFlow!.selectors.length).toBeGreaterThan(0);

        // Verify all selectors identified by the LLM are present on the page
        for (const selector of validationFlow!.selectors) {
            await expect(page.locator(selector)).toBeVisible();
        }
    });

    test('@smoke @p2 should report page structure via MCP tools', async () => {
        const mcpClient = new MCPClient(page);
        const structure = await mcpClient.getPageStructure();

        expect(structure.title).toBeTruthy();
        expect(structure.url).toBeTruthy();
        expect(structure.formCount).toBeGreaterThan(0);
        expect(structure.inputCount).toBeGreaterThan(0);

        console.log(`\nPage: ${structure.title}`);
        console.log(`URL: ${structure.url}`);
        console.log(
            `Forms: ${structure.formCount}, Inputs: ${structure.inputCount}, ` +
            `Buttons: ${structure.buttonCount}, Links: ${structure.linkCount}`
        );
    });

    test('@regression @p2 should expose form fields via MCP get_form_fields tool', async () => {
        const mcpClient = new MCPClient(page);
        const fields = await mcpClient.getFormFields();

        expect(fields.length).toBeGreaterThan(0);

        const nameField = fields.find(f => f.id === 'name');
        expect(nameField).toBeDefined();
        expect(nameField!.tag).toBe('input');

        const emailField = fields.find(f => f.id === 'email');
        expect(emailField).toBeDefined();
        expect(emailField!.type).toBe('email');
    });

    test('@regression @p3 should expose interactive elements via MCP get_interactive_elements tool', async () => {
        const mcpClient = new MCPClient(page);
        const elements = await mcpClient.getInteractiveElements();

        expect(elements.length).toBeGreaterThan(0);

        const inputs = elements.filter(e =>
            e.tag === 'input' || e.tag === 'textarea' || e.tag === 'select'
        );
        expect(inputs.length).toBeGreaterThan(0);
    });
});
