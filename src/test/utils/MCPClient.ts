import { Page } from '@playwright/test';

export interface MCPTool {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    execute: (params: Record<string, unknown>) => Promise<unknown>;
}

export interface PageStructure {
    url: string;
    title: string;
    headings: string[];
    formCount: number;
    buttonCount: number;
    linkCount: number;
    inputCount: number;
}

export interface InteractiveElement {
    tag: string;
    type: string | null;
    id: string | null;
    name: string | null;
    placeholder: string | null;
    text: string | null;
    role: string | null;
}

export interface FormField {
    tag: string;
    type: string | null;
    id: string | null;
    name: string | null;
    required: boolean;
    placeholder: string | null;
    label: string | null;
}

/**
 * MCPClient exposes Playwright page interactions as Model Context Protocol (MCP) tools,
 * allowing an LLM client to inspect and interact with the browser programmatically.
 */
class MCPClient {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    getTools(): MCPTool[] {
        return [
            {
                name: 'get_page_structure',
                description: 'Get high-level structure of the current web page including title, headings, and element counts',
                inputSchema: {},
                execute: async () => this.getPageStructure(),
            },
            {
                name: 'get_interactive_elements',
                description: 'Get all interactive elements (buttons, inputs, links) on the current page',
                inputSchema: {},
                execute: async () => this.getInteractiveElements(),
            },
            {
                name: 'get_form_fields',
                description: 'Get all form fields on the current page with their attributes',
                inputSchema: {},
                execute: async () => this.getFormFields(),
            },
            {
                name: 'get_page_text',
                description: 'Get the visible text content of the page',
                inputSchema: {},
                execute: async () => this.getPageText(),
            },
            {
                name: 'navigate_to_url',
                description: 'Navigate to a given URL',
                inputSchema: { url: { type: 'string' } },
                execute: async (params) => {
                    await this.page.goto(params['url'] as string);
                    return { success: true, url: params['url'] };
                },
            },
        ];
    }

    async getPageStructure(): Promise<PageStructure> {
        const url = this.page.url();
        const title = await this.page.title();
        const headings = await this.page.locator('h1, h2, h3, h4').allTextContents();
        const formCount = await this.page.locator('form').count();
        const buttonCount = await this.page.locator(
            'button, input[type="submit"], input[type="button"]'
        ).count();
        const linkCount = await this.page.locator('a[href]').count();
        const inputCount = await this.page.locator('input, textarea, select').count();

        return {
            url,
            title,
            headings: headings.map(h => h.trim()).filter(h => h.length > 0),
            formCount,
            buttonCount,
            linkCount,
            inputCount,
        };
    }

    async getInteractiveElements(): Promise<InteractiveElement[]> {
        const elements = await this.page
            .locator('button, input:not([type="hidden"]), textarea, select, a[href]')
            .all();

        const result: InteractiveElement[] = [];
        for (const el of elements) {
            const tag = await el.evaluate((e) => e.tagName.toLowerCase());
            const type = await el.getAttribute('type');
            const id = await el.getAttribute('id');
            const name = await el.getAttribute('name');
            const placeholder = await el.getAttribute('placeholder');
            const text = (await el.textContent())?.trim() ?? null;
            const role = await el.getAttribute('role');
            result.push({ tag, type, id, name, placeholder, text, role });
        }
        return result;
    }

    async getFormFields(): Promise<FormField[]> {
        const inputs = await this.page
            .locator('input:not([type="hidden"]), textarea, select')
            .all();

        const result: FormField[] = [];
        for (const input of inputs) {
            const tag = await input.evaluate((e) => e.tagName.toLowerCase());
            const type = await input.getAttribute('type');
            const id = await input.getAttribute('id');
            const name = await input.getAttribute('name');
            const required = await input.evaluate(
                (e) => (e as HTMLInputElement).required
            );
            const placeholder = await input.getAttribute('placeholder');

            let label: string | null = null;
            if (id) {
                const labelEl = this.page.locator(`label[for="${id}"]`);
                if (await labelEl.count() > 0) {
                    label = (await labelEl.first().textContent())?.trim() ?? null;
                }
            }

            result.push({ tag, type, id, name, required, placeholder, label });
        }
        return result;
    }

    async getPageText(): Promise<string> {
        return this.page.evaluate(() => document.body.innerText);
    }
}

export default MCPClient;
