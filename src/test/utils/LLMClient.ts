import { MCPTool, PageStructure, FormField, InteractiveElement } from './MCPClient';

export interface FunctionalFlow {
    id: string;
    name: string;
    description: string;
    steps: string[];
    selectors: string[];
    priority: 'high' | 'medium' | 'low';
    category: 'form' | 'navigation' | 'interaction' | 'validation';
}

export interface FlowAnalysis {
    pageTitle: string;
    url: string;
    flows: FunctionalFlow[];
    summary: string;
    analyzedAt: string;
}

/**
 * LLMClient orchestrates MCP tools to analyze a web page and identify functional flows.
 *
 * The client calls MCP tools (get_page_structure, get_form_fields,
 * get_interactive_elements) to build a picture of the page and then applies
 * heuristic analysis to produce structured FunctionalFlow objects.  The
 * analysis layer is designed to be swapped for a real LLM API call
 * (e.g. Claude or GPT-4) without changing the surrounding test code.
 */
class LLMClient {
    private tools: MCPTool[];

    constructor(tools: MCPTool[]) {
        this.tools = tools;
    }

    private async callTool<T>(name: string, params: Record<string, unknown> = {}): Promise<T> {
        const tool = this.tools.find(t => t.name === name);
        if (!tool) {
            throw new Error(`MCP tool '${name}' not found`);
        }
        return tool.execute(params) as Promise<T>;
    }

    async identifyFunctionalFlows(): Promise<FlowAnalysis> {
        const structure = await this.callTool<PageStructure>('get_page_structure');
        const fields = await this.callTool<FormField[]>('get_form_fields');
        const elements = await this.callTool<InteractiveElement[]>('get_interactive_elements');
        return this.analyzeFlows(structure, fields, elements);
    }

    private analyzeFlows(
        structure: PageStructure,
        fields: FormField[],
        elements: InteractiveElement[]
    ): FlowAnalysis {
        const flows: FunctionalFlow[] = [];

        // Form submission flow
        if (structure.formCount > 0 && fields.length > 0) {
            const requiredFields = fields.filter(f => f.required);
            const textInputs = fields.filter(f =>
                ['text', 'email', 'tel', 'number', null].includes(f.type)
            );
            const selects = fields.filter(f => f.tag === 'select');
            const radios = fields.filter(f => f.type === 'radio');
            const selectors = fields.filter(f => f.id).map(f => `#${f.id}`);

            flows.push({
                id: 'flow-form-submit',
                name: 'Form Submission Flow',
                description: `Complete and submit the form with ${fields.length} field(s) (${requiredFields.length} required)`,
                steps: [
                    ...textInputs.filter(f => f.id).map(f => `Fill "${f.label ?? f.id}" field`),
                    ...selects.filter(f => f.id).map(f => `Select option in "${f.label ?? f.id}"`),
                    ...radios.filter(f => f.id).map(f => `Choose radio option "${f.label ?? f.id}"`),
                    'Click Submit button',
                    'Verify form submission',
                ],
                selectors,
                priority: 'high',
                category: 'form',
            });
        }

        // Navigation flow
        const links = elements.filter(e => e.tag === 'a' && e.text && e.text.length > 0);
        if (links.length > 0) {
            flows.push({
                id: 'flow-navigation',
                name: 'Page Navigation Flow',
                description: `Navigate through ${links.length} available link(s) on the page`,
                steps: links.slice(0, 5).map(l => `Click "${l.text}" link`),
                selectors: [],
                priority: 'medium',
                category: 'navigation',
            });
        }

        // Button interaction flow
        const buttons = elements.filter(e =>
            (e.tag === 'button' || e.type === 'submit' || e.type === 'button') &&
            e.text && e.text.length > 0
        );
        if (buttons.length > 0) {
            flows.push({
                id: 'flow-button-interactions',
                name: 'Button Interaction Flow',
                description: `Interact with ${buttons.length} button(s) on the page`,
                steps: buttons.map(b => `Click "${b.text}" button`),
                selectors: buttons.filter(b => b.id).map(b => `#${b.id}`),
                priority: 'medium',
                category: 'interaction',
            });
        }

        // Input validation flow
        const emailInputs = fields.filter(f => f.type === 'email');
        const phoneInputs = fields.filter(f => f.type === 'tel');
        if (emailInputs.length > 0 || phoneInputs.length > 0) {
            flows.push({
                id: 'flow-validation',
                name: 'Input Validation Flow',
                description: 'Verify input validation for email and phone fields',
                steps: [
                    ...emailInputs.map(f => `Enter invalid email in "${f.label ?? f.id}" and verify error`),
                    ...phoneInputs.map(f => `Enter invalid phone in "${f.label ?? f.id}" and verify error`),
                    'Submit form with invalid data',
                    'Verify validation error messages appear',
                ],
                selectors: [
                    ...emailInputs.filter(f => f.id).map(f => `#${f.id}`),
                    ...phoneInputs.filter(f => f.id).map(f => `#${f.id}`),
                ],
                priority: 'high',
                category: 'validation',
            });
        }

        return {
            pageTitle: structure.title,
            url: structure.url,
            flows,
            summary: `Identified ${flows.length} functional flow(s): ${flows.map(f => f.name).join(', ')}`,
            analyzedAt: new Date().toISOString(),
        };
    }
}

export default LLMClient;
