const config = {
    timeouts: {
        defaultTimeout: 30000,
        shortTimeout: 5000,
        longTimeout: 60000
    },
    retries: {
        runMode: 2,
        testMode: 1
    },
    viewports: {
        desktop: {
            width: 1920,
            height: 1080
        },
        tablet: {
            width: 768,
            height: 1024
        },
        mobile: {
            width: 375,
            height: 812
        }
    },
    urls: {
        baseUrl: 'https://testautomationpractice.blogspot.com',
        apiBaseUrl: 'https://api.example.com' // if needed in future
    }
};

module.exports = config;