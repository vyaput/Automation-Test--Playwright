import { chromium, expect } from "@playwright/test";

const BASE_URL = "https://www.saucedemo.com/";
const USERNAME = "standard_user";
const PASSWORD = "secret_sauce";

async function main() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();

    try {
        await page.goto(BASE_URL);
        await page.locator("#user-name").fill(USERNAME);
        await page.locator("#password").fill(PASSWORD);
        await page.locator("#login-button").click();
        await expect(page).toHaveURL(`${BASE_URL}inventory.html`);
        console.log("PASSED: Login");

        const addButton = page.locator("#add-to-cart-sauce-labs-backpack");
        const product = page.locator(".inventory_item").filter({ has: addButton });
        const productName = await page.locator("#item_4_title_link").innerText();
        const productPrice = await product.locator(".inventory_item_price").innerText();
        await addButton.click();
        await expect(page.locator("#remove-sauce-labs-backpack")).toBeVisible();
        await expect(page.locator("#shopping_cart_container")).toHaveText("1");
        console.log(`PASSED: Add to cart (${productName} - ${productPrice})`);

        await page.locator("#shopping_cart_container a").click();
        await expect(page).toHaveURL(`${BASE_URL}cart.html`);
        await expect(page.locator(".title")).toHaveText("Your Cart");
        console.log("PASSED: Open shopping cart");

        const cartItem = page.locator(".cart_item");
        await expect(cartItem).toHaveCount(1);
        await expect(page.locator("#item_4_title_link")).toHaveText(productName);
        await expect(cartItem.locator(".cart_quantity")).toHaveText("1");
        await expect(cartItem.locator(".inventory_item_price")).toHaveText(productPrice);
        console.log("PASSED: Verify cart details");

        await page.locator("#checkout").click();
        await expect(page).toHaveURL(`${BASE_URL}checkout-step-one.html`);
        await expect(page.locator(".title")).toHaveText("Checkout: Your Information");
        console.log("PASSED: Proceed to checkout");
    } finally {
        await browser.close();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});