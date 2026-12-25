import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";
import { preview } from "vite";

test("loading waits for the board without consuming game time", async t => {
    const server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 } });
    t.after(() => server.httpServer.close());
    const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
    t.after(() => browser.close());
    const page = await browser.newPage({ reducedMotion: "no-preference" });
    const button = name => page.getByRole("button", { name, exact: true });
    const consent = button("Only accept necessary");
    await page.addLocatorHandler(consent, () => consent.click());

    // Delay each stage independently, even when idle preloading wins the race.
    const code = Promise.withResolvers();
    const textures = Promise.withResolvers();
    const requests = [];
    await page.route("**/assets/GamePage-*.js", async route => {
        await code.promise;
        await route.continue();
    });
    await page.route("**/textures/**", async route => {
        requests.push(route.request().url());
        await textures.promise;
        await route.continue();
    });

    await page.goto(server.resolvedUrls.local[0]);
    await page.locator("#isTimerOn").check();
    await page.locator("#timeLimitMin").fill("2");
    await page.locator("#timeLimitSec").fill("0");
    await button("Start Game").click();

    const status = page.getByRole("status");
    await status.getByText("Loading game").waitFor();
    const animations = () => status.evaluate(el => el.getAnimations({ subtree: true })
        .filter(animation => animation instanceof CSSAnimation && animation.animationName === "game-shimmer").length);
    assert.ok(await animations() > 0);
    code.resolve();

    await status.getByText("Preparing the 3D board").waitFor();
    assert.ok(await animations() > 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(await animations(), 0);
    assert.ok(await button("Pause").isDisabled());
    assert.ok(await button("Reset").isDisabled());
    assert.ok(await button("Quit").isEnabled());

    // Hold the download across a full countdown tick.
    await page.waitForTimeout(1300);
    assert.ok(await page.getByText("02m 00s").isVisible());
    textures.resolve();

    await status.waitFor({ state: "hidden" });
    assert.ok(await button("Pause").isEnabled());
    assert.ok(await button("Reset").isEnabled());
    assert.ok(requests.length > 0);
    assert.equal(new Set(requests).size, requests.length);
    await page.getByText(/^01m \d\ds$/).waitFor();

    await page.keyboard.press("1");
    await page.keyboard.press("3");
    await page.getByText("1", { exact: true }).waitFor();
});
