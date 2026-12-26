import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";
import { preview } from "vite";

async function openGame(t, options = {}) {
    const server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 } });
    t.after(() => server.httpServer.close());
    const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
    t.after(() => browser.close());
    const page = await browser.newPage({ reducedMotion: "no-preference", ...options });
    const button = name => page.getByRole("button", { name, exact: true });
    const consent = button("Only accept necessary");
    await page.addLocatorHandler(consent, () => consent.click());

    return { page, button, url: server.resolvedUrls.local[0] };
}

test("loading waits for the board without consuming game time", async t => {
    const { page, button, url } = await openGame(t);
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

    await page.goto(url);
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

test("running out of time triggers one medium vibration", async t => {
    const { page, button, url } = await openGame(t);
    await page.goto(url);
    await page.evaluate(() => {
        window.pulses = [];
        navigator.vibrate = pattern => {
            window.pulses.push(pattern);
            return true;
        };
    });
    await page.locator("#isTimerOn").check();
    await page.locator("#timeLimitMin").fill("0");
    await page.locator("#timeLimitSec").fill("1");
    await button("Start Game").click();
    await page.getByText("Game Over", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.pulses), [55]);
});

test("only one disk can land at a time, even during rapid drags", async t => {
    const { page, button, url } = await openGame(t, { viewport: { width: 1200, height: 750 } });
    await page.goto(url);
    await page.locator("#customDisks").fill("3");
    await page.locator("#isTimerOn").uncheck();
    await button("Start Game").click();
    const canvas = page.locator("canvas");
    await canvas.waitFor();
    await page.getByRole("status").waitFor({ state: "hidden" });

    // Screen positions of the disks in the default desktop view. Dispatch
    // consecutive drags in one frame so their animations always overlap.
    const drag = moves => canvas.evaluate((canvas, moves) => {
        const started = [];
        function pointer(type, x, y) {
            canvas.dispatchEvent(new PointerEvent(type, {
                bubbles: true, pointerType: "mouse", pointerId: 1, clientX: x, clientY: y,
            }));
        }
        for (const [x, y, target] of moves) {
            pointer("pointerdown", x, y);
            started.push(canvas.style.cursor === "grabbing");
            pointer("pointermove", target, 400);
            pointer("pointerup", target, 400);
        }
        return started;
    }, moves);
    const waitForMoves = n => page.locator(".game-stats").getByText(String(n), { exact: true }).waitFor();
    const left = 334, middle = 600, right = 866;
    const smallToMiddle = [right + 20, 534, middle];

    assert.deepEqual(await drag([[left + 20, 488, right]]), [true]);
    await waitForMoves(1);
    assert.deepEqual(await drag([[left + 20, 508, middle], smallToMiddle]), [true, false]);
    await waitForMoves(2);

    // The small disk must still be on the right. Stack it on the middle
    // tower, move it away again, then pick up the disk underneath.
    assert.deepEqual(await drag([smallToMiddle]), [true]);
    await waitForMoves(3);
    assert.deepEqual(await drag([[middle + 20, 512, right]]), [true]);
    await waitForMoves(4);
    assert.deepEqual(await drag([[middle + 20, 532, left]]), [true]);
    await waitForMoves(5);
});
