# Playwright TypeScript E2E Framework

Playwright + TypeScript E2E tests structured with a Maven-style layout inspired by `selenium-java-maven`.

## Structure

```
playwright-javascript/
├── src/
│   ├── main/
│   │   ├── pages/        # Page Objects (POM)
│   │   │   ├── BasePage.ts
│   │   │   └── HomePage.ts
│   │   └── config/       # Centralized config consumed by Playwright
│   │       └── config.ts
│   └── test/
│       ├── specs/        # Test files (suites/specs)
│       │   └── form.spec.ts
│       ├── utils/        # Shared helpers
│       │   └── Helper.ts
│       └── data/         # Test data models & factories
│           └── TestData.ts
├── screenshots/          # Saved screenshots (gitignored)
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Commands
- Run tests: `npm test`
- Headed mode: `npm run test:headed`
- UI mode: `npm run test:ui`
- Report: `npm run report`

## Notes
- Base URL is set in `src/main/config/config.ts`
- Pages/config under `src/main/*`; tests/helpers/data under `src/test/*`
