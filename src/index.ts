import { chromium, expect } from "@playwright/test";

const BASE_URL = "https://www.saucedemo.com/";
const USERNAME = "standard_user";
const PASSWORD = "secret_sauce";

async function main() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();

    try {
        await page.goto(BASE_URL);
        await page.locator('[data-test="username"]').fill(USERNAME);
        await page.locator('[data-test="password"]').fill(PASSWORD);
        await page.locator('[data-test="login-button"]').click();
        await expect(page).toHaveURL(`${BASE_URL}inventory.html`);
        console.log("PASSED: Login");

        const product = page.locator('[data-test="inventory-item"]').first();
        const productName = await product.locator('[data-test="inventory-item-name"]').innerText();
        const productPrice = await product.locator('[data-test="inventory-item-price"]').innerText();
        await product.getByRole("button", { name: "Add to cart" }).click();
        await expect(product.getByRole("button", { name: "Remove" })).toBeVisible();
        await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText("1");
        console.log(`PASSED: Add to cart (${productName} - ${productPrice})`);

        await page.locator('[data-test="shopping-cart-link"]').click();
        await expect(page).toHaveURL(`${BASE_URL}cart.html`);
        await expect(page.locator('[data-test="title"]')).toHaveText("Your Cart");
        console.log("PASSED: Open shopping cart");

        const cartItem = page.locator('[data-test="inventory-item"]');
        await expect(cartItem).toHaveCount(1);
        await expect(cartItem.locator('[data-test="inventory-item-name"]')).toHaveText(productName);
        await expect(cartItem.locator('[data-test="item-quantity"]')).toHaveText("1");
        await expect(cartItem.locator('[data-test="inventory-item-price"]')).toHaveText(productPrice);
        console.log("PASSED: Verify cart details");

        await page.locator('[data-test="checkout"]').click();
        await expect(page).toHaveURL(`${BASE_URL}checkout-step-one.html`);
        await expect(page.locator('[data-test="title"]')).toHaveText("Checkout: Your Information");
        console.log("PASSED: Proceed to checkout");
    } finally {
        await browser.close();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});