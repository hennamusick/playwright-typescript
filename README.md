# Playwright TypeScript E2E Framework

End-to-end test automation framework using Playwright + TypeScript, structured with a Maven-style layout inspired by `selenium-java-maven`.

## 📋 Table of Contents
- [Quickstart](#quickstart)
- [Overview](#overview)
- [How We Test](#how-we-test)
- [Contribution and Branching](#contribution-and-branching)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#structure)
- [Framework Architecture](#-framework-architecture)
    - [Page Object Model (POM)](#page-object-model-pom)
    - [BasePage Implementation](#basepage-implementation---line-by-line)
    - [Alert Handling Pattern](#alert-handling-pattern)
        - [Wait Utilities](#wait-utilities)
    - [Test Data Management](#test-data-management)
    - [Helper Utilities](#helper-utilities)
- [LLM + MCP Server Architecture](#-llm--mcp-server-architecture)
    - [How It Works](#how-it-works)
    - [Component Roles](#component-roles)
    - [Interaction Flow](#interaction-flow)
- [Configuration](#-configuration)
- [Commands](#commands)
- [Test Examples](#-test-examples)
- [Technologies](#-technologies-used)
- [Selenium vs Playwright Syntax](#selenium-vs-playwright-syntax)

## Quickstart

**Prerequisites:** Node.js 18+, npm, and Playwright browsers (`npx playwright install`).

**Install and run:**

```bash
npm install
npx playwright install
npm test                    # headless
npm run test:headed         # with browser UI
npm run test:ui             # interactive UI mode
```

**Config touchpoints:** base URL, timeouts, and viewports live in `src/main/config/config.ts`; the root `playwright.config.ts` imports it.

## Overview

- Purpose: Playwright + TypeScript E2E with Maven-style `src/main` (pages/config) and `src/test` (specs/utils/data).
- Page Objects: locators live only in `src/main/pages/`; all pages extend `BasePage`.
- Helpers: waits in `src/test/utils/Waits.ts`; screenshots and random data in `src/test/utils/Helper.ts`.
- Suites: form and alerts specs under `src/test/specs/`, tagged with `@smoke`/`@regression` and priority tags `@p1-@p3`.
- Reports: HTML report via `npm run report`; traces on first retry enabled by default.

## How We Test

- Tags and selection: use `@smoke`, `@regression`, plus `@p1-@p3`; configs in `configs/` grep these.
- Wait strategy: prefer `Waits.waitForVisible*` and `Waits.waitForCondition` presets (`short/medium/long/extraLong`) instead of `waitForTimeout`.
- Locators: keep them inside page objects; favor `getByRole` and attribute selectors; reuse HomePage’s robust submit locator for multi-form pages.
- Lifecycle: `beforeEach` builds page objects and navigates; `afterEach` captures screenshots and closes pages; alerts suite removes dialog listeners and closes browser in `afterAll`.
- Artifacts: screenshots land in `screenshots/`; HTML report in `playwright-report/`; traces are recorded on first retry.

## Contribution and Branching

- Branch naming: `feature/<short-desc>` or `chore/<short-desc>`; keep changes scoped.
- Structure: new pages extend `BasePage` and keep all locators inside `src/main/pages`; add shared helpers under `src/test/utils` rather than in specs.
- Tests: tag appropriately (`@smoke`, `@regression`, `@p1-@p3`), use Waits helpers, and clean up pages/contexts in hooks.
- Data: extend `src/test/data/TestData.ts` for new fixtures instead of hardcoding values in specs.
- Checks: run `npm test` (or relevant filtered run) before opening a PR; include a brief note of scenarios covered.

## Troubleshooting

- Browsers missing: run `npx playwright install` if tests error about missing browsers.
- Wrong base URL: adjust `urls.baseUrl` in `src/main/config/config.ts` instead of hardcoding in specs.
- Flaky clicks: ensure locators live in page objects and use the wait helpers; avoid raw `page.waitForTimeout`.
- Reports not opening: regenerate with `npm run report` after a test run; HTML lives in `playwright-report/`.

## Structure

```
playwright-javascript/
├── src/
│   ├── main/
│   │   ├── pages/        # Page Objects (POM)
│   │   │   ├── BasePage.ts
│   │   │   ├── HomePage.ts
│   │   │   └── AlertsPage.ts
│   │   └── config/       # Centralized config consumed by Playwright
│   │       └── config.ts
│   └── test/
│       ├── specs/        # Test files (suites/specs)
│       │   ├── form.spec.ts
│       │   └── alerts.spec.ts
│       ├── utils/        # Shared helpers
│       │   ├── Helper.ts
│       │   └── Waits.ts
│       └── data/         # Test data models & factories
│           └── TestData.ts
├── screenshots/          # Saved screenshots (gitignored)
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## 🏗️ Framework Architecture

### Page Object Model (POM)

This framework implements the Page Object Model pattern with TypeScript for type safety and maintainability:

#### **BasePage Implementation - Line by Line**

```typescript
// Line 1: Import Playwright types
import { Page } from '@playwright/test';
```
- **`Page`** - Playwright's page interface for browser tab interactions
- **Purpose:** Type safety for all page methods

```typescript
// Line 3-4: Abstract class declaration
class BasePage {
    protected page: Page;
```
- **`class BasePage`** - Base template for all page objects
- **`protected page: Page`** - Instance variable accessible to child classes
- **Why protected?** Child classes need direct access for complex operations

```typescript
// Line 6-8: Constructor
    constructor(page: Page) {
        this.page = page;
    }
```
- **`constructor(page: Page)`** - Receives Playwright page instance
- **`this.page = page`** - Stores reference for use in all methods
- **Flow:** Test creates `HomePage(page)` → constructor stores page → methods can use it

```typescript
// Line 10-12: Navigation method
    async navigate(path: string = '/'): Promise<void> {
        await this.page.goto(path);
    }
```
- **`async`** - Asynchronous operation (waits for navigation)
- **`path: string = '/'`** - Optional parameter with default value
- **`Promise<void>`** - Returns promise (TypeScript best practice)
- **`await this.page.goto(path)`** - Navigates to URL (baseURL + path)

```typescript
// Line 14-16: Get page title
    async getTitle(): Promise<string> {
        return this.page.title();
    }
```
- **`Promise<string>`** - Returns title as string
- **Purpose:** Verify correct page loaded

**Benefits:**
- ✅ **Type Safety** - TypeScript catches errors at compile time
- ✅ **Reusability** - All pages inherit common methods
- ✅ **Maintainability** - Change once, applies to all pages
- ✅ **Clean Tests** - Simple API: `homePage.navigate()`

---

#### **HomePage Example - Typed Locators**

```typescript
import { Locator, Page } from '@playwright/test';
import BasePage from './BasePage';

class HomePage extends BasePage {
    // Typed locators - Playwright's Locator interface
    private nameInput: Locator;
    private emailInput: Locator;
    private submitButton: Locator;

    constructor(page: Page) {
        super(page); // Call BasePage constructor
        
        // Initialize locators
        this.nameInput = page.locator('#name');
        this.emailInput = page.locator('#email');
        this.submitButton = page.locator('button[type="submit"]');
    }

    // Typed methods
    async fillName(name: string): Promise<void> {
        await this.nameInput.fill(name);
    }

    async fillEmail(email: string): Promise<void> {
        await this.emailInput.fill(email);
    }

    async submitForm(): Promise<void> {
        await this.submitButton.click();
    }
}

export default HomePage;
```

**Key TypeScript Features:**
- **`private`** - Locators encapsulated, not exposed to tests
- **`Locator`** - Playwright's typed locator interface
- **`async/await`** - All Playwright actions are asynchronous
- **`Promise<void>`** - Explicit return types
- **`export default`** - ES6 module export

---

### Alert Handling Pattern

Playwright's dialog handling is event-based:

```typescript
test('should handle simple alert', async () => {
    let handled = false;

    // 1) Register dialog listener BEFORE triggering
    page.once('dialog', async dialog => {
        expect(dialog.type()).toBe('alert');
        expect(dialog.message()).toBeTruthy();
        await dialog.accept();
        handled = true;
    });

    // 2) Trigger the alert
    await alertsPage.clickSimpleAlert();
    
    // 3) Explicit wait instead of fixed sleep
    await Waits.waitForCondition(() => handled, Waits.short);
});
```

**Line-by-Line Breakdown:**

1. **`page.once('dialog', async dialog => {...})`**
   - **`once`** - Listen for ONE dialog event (auto-removes listener after)
   - **`'dialog'`** - Event name for JavaScript dialogs (alert/confirm/prompt)
   - **`async dialog => {...}`** - Async callback receives dialog object
   - **Why before click?** Dialog blocks execution, listener must be ready

2. **`expect(dialog.type()).toBe('alert')`**
   - **`dialog.type()`** - Returns 'alert', 'confirm', or 'prompt'
   - **Purpose:** Verify correct dialog appeared

3. **`expect(dialog.message()).toBeTruthy()`**
   - **`dialog.message()`** - Gets dialog text
   - **`toBeTruthy()`** - Verifies message is not empty

4. **`await dialog.accept()`**
   - **`accept()`** - Clicks OK button
   - **Alternative:** `dialog.dismiss()` for Cancel
   - **Must await:** Dialog handling is async

5. **`await alertsPage.clickSimpleAlert()`**
   - **After listener:** Now safe to trigger dialog
   - **Listener catches it:** Dialog handled automatically

6. **`await page.waitForTimeout(500)`**
   - **Purpose:** Ensure dialog processing complete
   - **Note:** In production, use explicit wait for element state

**Prompt Dialog with Input:**

```typescript
page.once('dialog', async dialog => {
    expect(dialog.type()).toBe('prompt');
    // Accept WITH text input
    await dialog.accept('Harry Potter');
});
```
- **`accept('Harry Potter')`** - Passes text to prompt input

**Confirmation Dialog - Dismiss:**

```typescript
page.once('dialog', async dialog => {
    expect(dialog.type()).toBe('confirm');
    // Click Cancel button
    await dialog.dismiss();
});
```


### Wait Utilities

Centralized explicit waits (no sleeps) via `src/test/utils/Waits.ts`:

```typescript
// Presets
Waits.short;  // { timeout: 2000, interval: 100 }
Waits.medium; // { timeout: 3000, interval: 100 }
Waits.long;   // { timeout: 4000, interval: 200 }
Waits.extraLong; // { timeout: 8000, interval: 200 }

// Boolean conditions
await Waits.waitForCondition(() => someFlag, Waits.short);

// Element state helpers
await Waits.waitForVisible(page.locator('#name'));
await Waits.waitForEnabled(page.getByRole('button', { name: /submit/i }));
await Waits.waitForVisibleAndEnabled(page.locator('#save'));
```

**Why:** removes hardcoded sleeps, keeps timing consistent, and documents intent at call site.

---

### Test Data Management

Centralized test data with TypeScript types:

```typescript
// Define data structure
type UserData = {
    name: string;
    email: string;
    phone: string;
    // ... more fields
};

class TestData {
    // Typed return value
    static getUserData(): UserData {
        return {
            name: 'John Doe',
            email: 'john.doe@example.com',
            phone: '1234567890',
            // ... more fields
        };
    }
}
```

**Usage in Tests:**

```typescript
test('should fill form', async () => {
    const userData = TestData.getUserData();
    
    await homePage.fillName(userData.name);
    await homePage.fillEmail(userData.email);
    // TypeScript autocomplete works!
});
```

**Benefits:**
- ✅ **Type Safety** - Typos caught at compile time
- ✅ **Autocomplete** - IDE suggests available fields
- ✅ **Centralized** - Update once, applies everywhere
- ✅ **Reusable** - Multiple tests share same data

---

### Helper Utilities

Static helper methods for common operations:

```typescript
class Helper {
    // Screenshot with timestamp
    static async takeScreenshot(page: Page, name: string): Promise<void> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        await page.screenshot({
            path: `./screenshots/${name}-${timestamp}.png`,
            fullPage: true
        });
    }

    // Random data generators
    static getRandomString(length: number = 8): string {
        return Math.random().toString(36).substring(2, length + 2);
    }

    static getRandomEmail(): string {
        return `test.${this.getRandomString()}@example.com`;
    }
}
```

**Key Patterns:**
- **`static`** - No instance needed: `Helper.getRandomEmail()`
- **Default parameters** - `length: number = 8`
- **Type annotations** - All parameters and returns typed
- **Timestamp** - `new Date().toISOString()` for unique filenames

---

## 🤖 LLM + MCP Server Architecture

This framework supports an AI-driven testing layer built on top of the existing Playwright infrastructure. An **LLM Client** (e.g., Claude, GPT-4) communicates with a **Model Context Protocol (MCP) Server** that exposes Playwright browser actions as callable tools, enabling the language model to autonomously navigate pages, identify functional flows, and generate or validate test scenarios.

### How It Works

```mermaid
flowchart TD
    subgraph TestLayer["🧪 Test Layer"]
        SPEC[Test Specs\nform.spec.ts / alerts.spec.ts]
        PO[Page Objects\nHomePage / AlertsPage]
        TD[Test Data\nTestData.ts]
        HLP[Helpers & Waits\nHelper.ts / Waits.ts]
    end

    subgraph AILayer["🤖 AI / LLM Layer"]
        LC[LLM Client\ne.g. Claude / GPT-4]
        MCP[MCP Server\n@playwright/mcp]
    end

    subgraph BrowserLayer["🌐 Browser Layer"]
        PW[Playwright Engine\nChromium / Firefox / WebKit]
        APP[Web Application\nTarget Under Test]
    end

    subgraph ConfigLayer["⚙️ Configuration"]
        CFG[playwright.config.ts\n+ src/main/config/config.ts]
    end

    %% Traditional test flow
    SPEC -->|uses| PO
    SPEC -->|reads| TD
    SPEC -->|uses| HLP
    PO   -->|Playwright API calls| PW
    CFG  -->|baseURL / timeouts / browsers| PW

    %% AI-driven flow
    LC   -->|"Tool calls\n(navigate, click, fill, snapshot)"| MCP
    MCP  -->|"Browser actions\n(goto, locator.click, fill)"| PW
    PW   -->|"Accessibility snapshot\n/ screenshots / DOM"| MCP
    MCP  -->|"Structured results\n(page state, text, errors)"| LC

    %% Shared browser target
    PW   -->|controls| APP
    APP  -->|responses / DOM events| PW
```

### Component Roles

| Component | Role |
|-----------|------|
| **LLM Client** | Receives a high-level goal (e.g., "identify all form flows on the page") and issues step-by-step tool calls to the MCP server |
| **MCP Server** | Translates LLM tool calls into Playwright API actions (navigate, click, fill, snapshot) and returns page state back to the LLM |
| **Page Objects** (`src/main/pages/`) | Encapsulate locators and user-facing actions; reused by both human-written specs and LLM-generated steps |
| **Test Specs** (`src/test/specs/`) | Traditional Playwright tests; can embed LLM-generated scenarios or run alongside AI-driven flows |
| **Test Data** (`src/test/data/`) | Supplies typed fixtures to both human-written and AI-assisted tests |
| **Helpers / Waits** (`src/test/utils/`) | Shared timing utilities and screenshot helpers consumed by all layers |
| **Playwright Engine** | The actual browser automation layer — driven either by Page Objects or by MCP Server tool responses |
| **Config** (`playwright.config.ts`) | Central configuration (base URL, timeouts, browsers) applied to every execution path |

### Interaction Flow

The sequence below shows how an AI-driven flow identifies functional flows on a page:

```
LLM Client                MCP Server              Playwright             Web App
    │                         │                       │                     │
    │── navigate("/") ────────>│                       │                     │
    │                         │── page.goto("/") ────>│                     │
    │                         │                       │── HTTP request ────>│
    │                         │                       │<── HTML response ───│
    │                         │<── accessibility ─────│                     │
    │                         │    snapshot           │                     │
    │<── page snapshot ───────│                       │                     │
    │                         │                       │                     │
    │  [LLM analyses snapshot,│                       │                     │
    │   identifies form fields│                       │                     │
    │   and buttons]          │                       │                     │
    │                         │                       │                     │
    │── fill("#name","John") ─>│                       │                     │
    │                         │── locator.fill() ────>│                     │
    │<── success ─────────────│                       │                     │
    │                         │                       │                     │
    │── click("submit") ──────>│                       │                     │
    │                         │── locator.click() ───>│                     │
    │                         │                       │── form submit ─────>│
    │                         │                       │<── confirmation ────│
    │                         │<── updated snapshot ──│                     │
    │<── result snapshot ─────│                       │                     │
    │                         │                       │                     │
    │  [LLM validates result  │                       │                     │
    │   and generates test    │                       │                     │
    │   assertions]           │                       │                     │
```

**Key integration points:**
- The MCP server exposes Playwright as a set of named tools (`navigate`, `click`, `fill`, `snapshot`, `screenshot`) that the LLM calls by name.
- The LLM receives an **accessibility tree snapshot** (structured text representation of the DOM) after each action, allowing it to reason about page state without needing to interpret raw HTML.
- Human-written specs in `src/test/specs/` and LLM-driven flows share the same Playwright browser context and configuration, so both benefit from the same cross-browser support, wait strategies, and artifact capture (screenshots, traces).

---

## 📝 Configuration

### Playwright Config - Line by Line

```typescript
import { defineConfig, devices } from '@playwright/test';
import config from './src/main/config/config';

export default defineConfig({
  testDir: './src/test/specs',
  timeout: config.timeouts.defaultTimeout,
  expect: {
    timeout: config.timeouts.shortTimeout,
  },
    reporter: [['html', { open: 'never' }]],
  use: {
        baseURL: config.urls.baseUrl,
        headless: process.env.HEADED !== 'true',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    viewport: config.viewports.desktop,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
```

**Configuration Breakdown:**

- **`testDir`** - Where to find test files
- **`timeout`** - Test timeout (30 seconds default)
- **`expect.timeout`** - Assertion timeout (5 seconds)
- **`baseURL`** - Prepended to all `page.goto('/')` calls
- **`trace`** - Record trace on first retry (debugging)
- **`screenshot`** - Auto-capture on failure
- **`viewport`** - Browser window size
- **`projects`** - Run tests in multiple browsers

**Centralized Config Object:**

```typescript
const config = {
    timeouts: {
        defaultTimeout: 30000,
        shortTimeout: 5000,
        longTimeout: 60000,
    },
    viewports: {
        desktop: { width: 1920, height: 1080 },
        tablet: { width: 768, height: 1024 },
        mobile: { width: 375, height: 812 },
    },
    urls: {
        baseUrl: 'https://testautomationpractice.blogspot.com',
    },
};

export default config;
```

---

## 🧪 Test Examples

### Form Test Structure

```typescript
test.describe('Form Automation Tests', () => {
    let homePage: HomePage;
    let page: Page;
    let browser: Browser;

    test.beforeEach(async ({ page: testPage, browser: testBrowser }) => {
        page = testPage;
        browser = testBrowser;
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test.afterAll(async () => {
        if (browser) {
            await browser.close();
        }
    });

    test.afterEach(async () => {
        if (page) {
            await Helper.takeScreenshot(page, 'form-test');
            await page.close();
        }
    });

    test('should fill and submit form', async () => {
        const userData = TestData.getUserData();
        
        await homePage.fillName(userData.name);
        await homePage.fillEmail(userData.email);
        await homePage.submitForm();
    });
});
```

**Test Lifecycle:**

1. **`beforeEach`** - Runs before every test
   - Fresh page for each test
   - Navigate to starting point
   - Initialize page objects

2. **`afterEach`** - Runs after every test
   - Take screenshot
   - Close page

3. **`afterAll`** - Runs once after all tests
   - Close browser

### Resource Cleanup Patterns
- Close pages in `afterEach` to avoid leaked contexts and memory: see [src/test/specs/form.spec.ts](src/test/specs/form.spec.ts) and [src/test/specs/alerts.spec.ts](src/test/specs/alerts.spec.ts).
- Capture screenshots in `afterEach` using `Helper.takeScreenshot(page, name)` before closing the page.
- In alert tests, remove dialog listeners with `page.removeAllListeners('dialog')` in `afterEach` to prevent cross-test interference.
- Close any newly opened tabs/popups after assertions (e.g., `newPage.close()` / `popup.close()`).
- Close the browser in `afterAll` for suites that create long-lived contexts (see alerts suite).

### Debugging & Tracing
- Traces: Base config enables `trace: 'on-first-retry'` to capture traces on the first retry. Open traces with `npx playwright show-trace <path-to-trace.zip>`.
- HTML report: Reporter is configured with `open: 'never'`; use `npm run report` to open the aggregated HTML report.
- UI mode: Use `npm run test:ui` for interactive debugging (step through, inspect locators, re-run tests).
- Debug run: `npx playwright test --debug` launches with inspector for deeper troubleshooting.

---

### Window & Tab Handling

```typescript
test('should open new tab', async ({ context }) => {
    // Listen for new page event
    const pagePromise = context.waitForEvent('page');
    
    // Trigger new tab
    await alertsPage.clickNewTab();
    
    // Get the new page
    const newPage = await pagePromise;
    await newPage.waitForLoadState();
    
    // Interact with new tab
    expect(newPage.url()).toBeTruthy();
    
    // Close it
    await newPage.close();
});
```

**Key Concepts:**
- **`context`** - Browser context (manages multiple pages)
- **`waitForEvent('page')`** - Promise resolves when new page opens
- **Set up before trigger** - Like dialog handling
- **`newPage`** - Separate Page object for new tab

---

## Commands

### Run Tests
```bash
# All tests headless
npm test

# All tests with browser UI
npm run test:headed

# Interactive UI mode
npm run test:ui

# Specific test file
npx playwright test src/test/specs/alerts.spec.ts

# Specific test file headed
npx playwright test src/test/specs/alerts.spec.ts --headed

# Show HTML report
npm run report

# Smoke suite (tags @smoke)
npx playwright test --config=configs/playwright.smoke.config.ts

# Regression suite (tags @regression)
npx playwright test --config=configs/playwright.regression.config.ts
```

### Suite Tagging
- Tests use tags in titles (e.g., `@smoke`, `@regression`, priorities `@p1/@p2/@p3`).
- The configs in `configs/` apply `grep` to select tests by tag.

### Development
```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Run with debugging
npx playwright test --debug
```

---

## 🛠️ Technologies Used

- **Playwright 1.39+** - Modern browser automation
- **TypeScript 5.3+** - Type-safe JavaScript
- **Node.js 18+ (LTS)** - Runtime environment
- **Page Object Model** - Design pattern
- **ES6 Modules** - Import/export syntax
- **Async/Await** - Asynchronous operations

---

## Selenium vs Playwright Syntax

- **Locators**: Selenium `driver.findElement(By.id("name"))` vs Playwright `page.locator('#name')` with retry-ability built in.
- **Waits**: Selenium often uses `WebDriverWait(driver, 10).until(...)`; Playwright auto-waits plus explicit helpers like `await locator.waitFor()` or `await Waits.waitForCondition(..., Waits.short)`.
- **Dialogs**: Selenium `driver.switchTo().alert().accept()` after the alert appears; Playwright pre-registers `page.once('dialog', handler)` before triggering.
- **New Tabs/Windows**: Selenium `driver.getWindowHandles()` and `switchTo().window(handle)`; Playwright `const newPage = await context.waitForEvent('page')` with first-class `Page` objects.
- **Assertions**: Selenium typically pairs with TestNG/JUnit assertions; Playwright ships `expect(locator).toBeVisible()` and `expect(page).toHaveURL()` directly in `@playwright/test`.

---

## 🚀 Why Playwright Over Selenium?

### 1. **Auto-Waiting & Smart Retries**
- **Playwright**: Built-in auto-wait for actionability (visible, stable, enabled) before every action. No explicit waits needed for most cases.
- **Selenium**: Requires manual `WebDriverWait` or implicit waits; prone to flaky tests from timing issues.

### 2. **Modern Architecture**
- **Playwright**: Uses WebSocket protocol for direct browser communication, enabling faster and more reliable automation.
- **Selenium**: Relies on WebDriver protocol with JSON wire protocol overhead, adding latency.

### 3. **Cross-Browser Support**
- **Playwright**: Single API for Chromium, Firefox, and WebKit (Safari). True browser engines, not emulation.
- **Selenium**: Supports multiple browsers but requires separate driver executables and version management.

### 4. **Network Interception & Mocking**
- **Playwright**: Built-in network interception, request/response manipulation, and API mocking without external tools.
- **Selenium**: Requires third-party proxies (BrowserMob, Browsermob-proxy) for network control.

### 5. **Parallel Execution**
- **Playwright**: Native parallel test execution out of the box with worker threads and isolated browser contexts.
- **Selenium Grid**: Requires complex Grid setup for parallel execution across machines.

### 6. **Browser Context Isolation**
- **Playwright**: Lightweight browser contexts (isolated sessions) without launching new browser instances.
- **Selenium**: Each session requires a full browser instance, consuming more resources.

### 7. **Built-in Test Runner**
- **Playwright**: Includes `@playwright/test` with fixtures, assertions, screenshots, videos, and HTML reports.
- **Selenium**: No built-in runner; requires TestNG, JUnit, Mocha, or similar frameworks.

### 8. **Auto-Screenshots & Videos**
- **Playwright**: Automatic failure screenshots, video recording, and trace files with timeline viewer.
- **Selenium**: Manual screenshot capture with custom code; no built-in video recording.

### 9. **Actionability Checks**
- **Playwright**: Automatically checks if element is attached, visible, stable, enabled, and not obscured before actions.
- **Selenium**: Only checks element presence; developers must manually verify visibility and clickability.

### 10. **Developer Experience**
- **Playwright**: Modern TypeScript/JavaScript async/await syntax, excellent IDE support, codegen tool, inspector, and trace viewer.
- **Selenium**: Older API patterns, requires more boilerplate, limited debugging tools.

### 11. **Mobile & Responsive Testing**
- **Playwright**: Built-in device emulation with viewport sizes, user agents, touch events, and geolocation.
- **Selenium**: Requires additional configuration for responsive testing; no native mobile emulation.

### 12. **Shadow DOM & iFrames**
- **Playwright**: Seamless interaction with shadow DOM and iframes without explicit context switching.
- **Selenium**: Requires `switchTo().frame()` and complex selectors for shadow DOM piercing.

### Performance Comparison

| Feature | Selenium | Playwright |
|---------|----------|------------|
| Test execution speed | Slower | **2-3x faster** |
| Browser launch time | ~3-5s | **~1-2s** |
| Auto-wait | ❌ Manual | ✅ Built-in |
| Network mocking | ❌ External tools | ✅ Native |
| Parallel execution | ❌ Requires Grid | ✅ Out of box |
| Video recording | ❌ Manual | ✅ Automatic |
| Browser context isolation | ❌ | ✅ |

### When to Use Selenium
- Legacy projects with existing Selenium infrastructure
- Need for Java/C#/Ruby/Python ecosystems with mature Selenium bindings
- Testing older browser versions (IE11, legacy Firefox)
- Large distributed testing across physical devices

### When to Use Playwright
- New projects or greenfield automation
- Modern web applications with SPAs (React, Angular, Vue)
- Need for fast, reliable tests with minimal flakiness
- API testing combined with browser automation
- Rich debugging and tracing requirements

---

## 📚 Key Takeaways

### TypeScript Benefits
- **Compile-time errors** - Catch typos before running tests
- **IntelliSense** - IDE autocomplete for methods/properties
- **Refactoring** - Safe renames across codebase
- **Documentation** - Types serve as inline docs

### Playwright Advantages
- **Auto-wait** - Smart waiting for elements
- **Multiple browsers** - Test in Chrome, Firefox, Safari
- **Modern APIs** - Clean, intuitive syntax
- **Fast execution** - Parallel test running
- **DevTools integration** - Debug with browser tools

### Framework Features
- **Maven-style structure** - Separates main/test code
- **Centralized config** - Easy environment management
- **Reusable components** - Page objects, helpers, data
- **Type safety** - TypeScript everywhere
- **Screenshot capture** - Automatic on failure or manual
- **Multiple browsers** - Cross-browser testing

---

## 🤝 Contributing

### Adding New Page Objects

1. Create in `src/main/pages/`
2. Extend `BasePage`
3. Define typed locators
4. Add typed methods
5. Export as default

### Adding New Tests

1. Create in `src/test/specs/`
2. Import page objects
3. Use `test.describe()` for grouping
4. Add `beforeEach` for setup
5. Write individual test cases
6. Add `afterEach` for cleanup

---

## 📖 Additional Resources

- [Playwright Documentation](https://playwright.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Page Object Model Pattern](https://playwright.dev/docs/pom)
