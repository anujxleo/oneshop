const puppeteer = require('puppeteer');

(async () => {
    try {
        const browser = await puppeteer.launch({ headless: 'new' });
        const page = await browser.newPage();
        
        page.on('console', msg => console.log('PAGE LOG:', msg.text()));
        page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
        page.on('response', response => {
            if (!response.ok()) {
                console.log('PAGE HTTP ERROR:', response.status(), response.url());
            }
        });

        await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'networkidle2' });
        
        console.log("Navigating to cart...");
        await page.goto('http://127.0.0.1:8080/cart.html', { waitUntil: 'networkidle2' });
        console.log("Done checking.");
        
        await browser.close();
    } catch (e) {
        console.error("Script error:", e);
    }
})();
