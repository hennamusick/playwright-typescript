type Viewport = {
    width: number;
    height: number;
};

const config = {
    timeouts: {
        defaultTimeout: 30000,
        shortTimeout: 5000,
        longTimeout: 60000,
    },
    retries: {
        runMode: 2,
        testMode: 1,
    },
    viewports: {
        desktop: {
            width: 1920,
            height: 1080,
        } satisfies Viewport,
        tablet: {
            width: 768,
            height: 1024,
        } satisfies Viewport,
        mobile: {
            width: 375,
            height: 812,
        } satisfies Viewport,
    },
    urls: {
        baseUrl: 'https://testautomationpractice.blogspot.com',
        apiBaseUrl: 'https://api.example.com',
    },
};

export default config;