import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";
import { preview } from "vite";

const phones = [[320, 568], [360, 800], [390, 844], [430, 932], [568, 320], [844, 390]];

async function checkLayout(page, selectors) {
    const problems = await page.evaluate(selectors => {
        const boxes = selectors.map(s => [s, document.querySelector(s).getBoundingClientRect()]);
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth) problems.push("horizontal overflow");
        for (const [name, a] of boxes) {
            if (!a.width || a.left < 0 || a.right > innerWidth + 1) problems.push(name);
            for (const [other, b] of boxes) {
                if (name !== other && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
                    problems.push(name + " overlaps " + other);
                }
            }
        }
        return problems;
    }, selectors);
    assert.deepEqual(problems, [], JSON.stringify(page.viewportSize()) + " " + problems.join(", "));
}

test("phone layout, touch moves and camera gestures", async t => {
    const server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 } });
    t.after(() => server.httpServer.close());
    const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
    t.after(() => browser.close());
    const page = await browser.newPage({
        isMobile: true, hasTouch: true, viewport: { width: 320, height: 568 },
    });
    const button = name => page.getByRole("button", { name, exact: true });
    const vibration = page.getByRole("switch", { name: "Vibration" });
    await page.addInitScript(() => {
        window.pulses = [];
        navigator.vibrate = pattern => {
            window.pulses.push(pattern);
            return true;
        };
    });
    const takePulses = () => page.evaluate(() => window.pulses.splice(0));
    const consent = button("Only accept necessary");
    await page.addLocatorHandler(consent, () => consent.tap());
    await page.goto(server.resolvedUrls.local[0]);
    await button("Start Game").waitFor();
    const header = [".brand", ".touch-help", "[aria-label='Open settings']"];
    for (const [width, height] of phones) {
        await page.setViewportSize({ width, height });
        await checkLayout(page, [...header, "#nickname", "#customDisks", "#timeLimitMin", "#timeLimitSec"]);
    }
    await page.setViewportSize({ width: 320, height: 568 });
    await button("How to play").tap();
    await checkLayout(page, ["#touch-help", "[aria-label='Close help']"]);
    await button("Close help").tap();
    await button("Open settings").tap();
    await checkLayout(page, ["#theme-select", "#volume-slider", "[role='switch']", "[aria-label='Close settings']"]);
    assert.ok(await vibration.isChecked());
    await vibration.tap();
    await page.reload();
    await button("Open settings").tap();
    assert.equal(await vibration.isChecked(), false);
    await button("Close settings").tap();
    await button("Scoreboard").tap();
    await button("Back").waitFor();
    await checkLayout(page, ["main h1", "main button"]);
    await button("Back").tap();
    await page.locator("#customDisks").fill("3");
    await page.locator("#isTimerOn").uncheck();
    await button("Start Game").tap();
    const canvas = page.locator("canvas");
    await canvas.waitFor();
    await page.getByRole("status").waitFor({ state: "hidden" });

    for (const [width, height] of [...phones, [390, 844]]) {
        await page.setViewportSize({ width, height });
        await page.waitForFunction(() => {
            const box = document.querySelector("canvas").getBoundingClientRect();
            return Math.abs(box.width - innerWidth) < 1 && box.bottom <= innerHeight + 1;
        });
        await checkLayout(page, [...header, ".game-stats", ".game-actions", "canvas"]);
        const box = await canvas.boundingBox();
        assert.ok(box.height > height / 2);
        assert.ok((await button("Quit").boundingBox()).y < height - 40);
    }

    // The phone is now upright. These are screen coordinates on the three
    // stacks, deliberately independent of the game's projection algorithm.
    const box = await canvas.boundingBox();
    const y = Math.round(box.y + box.height / 2 + 18);
    const left = [92, y], middle = [195, y], right = [298, y];
    const client = await page.context().newCDPSession(page);
    const send = (type, ...points) => client.send("Input.dispatchTouchEvent", {
        type, touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    });
    const tap = point => page.touchscreen.tap(...point);
    const moves = page.locator(".game-stats > div:first-child > div:last-child");
    const expectMoves = n => page.waitForFunction(expected =>
        document.querySelector(".game-stats > div:first-child > div:last-child").textContent === String(expected), n);
    const frame = async () => {
        // Wait for the WebGL renderer to present the latest view.
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        return canvas.screenshot();
    };

    await tap(left);
    await tap(left);
    assert.equal(await moves.innerText(), "0");
    assert.deepEqual(await takePulses(), [], "disabled vibration must stay silent");
    await button("Open settings").tap();
    await button("Mute audio").tap();
    await vibration.tap();
    await button("Close settings").tap();
    await send("touchStart", left);
    await send("touchMove", middle);
    await page.getByText("Choose a green tower").waitFor();
    assert.deepEqual(await takePulses(), [15], "pickup should vibrate even with muted audio");
    await page.waitForTimeout(1100);
    await send("touchMove", right);
    // Sample in the browser so a slow test runner cannot miss the landing.
    await moves.evaluate(counter => {
        window.addEventListener("pointerup", () => {
            requestAnimationFrame(() => requestAnimationFrame(() => {
                counter.dataset.movesDuringDrop = counter.textContent;
            }));
        }, { capture: true, once: true });
    });
    await send("touchEnd");
    await expectMoves(1);
    assert.deepEqual(await takePulses(), [15], "a completed landing should vibrate once");
    assert.equal(await moves.getAttribute("data-moves-during-drop"), "0",
        "the move must only count after the disk lands");
    const afterDrag = await frame();
    await button("Reset view").tap();
    assert.ok(afterDrag.equals(await frame()), "dragging a disk must leave the camera stationary");

    await send("touchStart", left);
    await send("touchMove", right);
    await page.getByText("A larger disk cannot go on a smaller one").waitFor();
    await send("touchEnd");
    assert.deepEqual(await takePulses(), [15], "an invalid move should only vibrate on pickup");
    assert.equal(await moves.innerText(), "1");

    await send("touchStart", [110, 270]);
    await send("touchMove", [220, 315]);
    await send("touchEnd");
    assert.ok(!afterDrag.equals(await frame()), "dragging the background must orbit");
    await button("Reset view").tap();
    await send("touchStart", left);
    await send("touchMove", middle);
    await send("touchStart", middle, right);
    await send("touchMove", [130, y], [340, y]);
    await send("touchEnd");
    assert.equal(await moves.innerText(), "1");
    assert.ok(!afterDrag.equals(await frame()), "a pinch must change the view");
    await button("Reset view").tap();

    await send("touchStart", [75, 305], [205, 305]);
    await send("touchMove", [105, 340], [235, 340]);
    await send("touchEnd");
    assert.ok(!afterDrag.equals(await frame()), "sliding two fingers must pan");
    await button("Reset view").tap();
    assert.ok(afterDrag.equals(await frame()), "reset view must restore the board after a pan");

    await send("touchStart", left);
    await send("touchMove", middle);
    await send("touchCancel");
    assert.equal(await moves.innerText(), "1");

    await button("Pause").tap();
    await tap(left);
    await tap(middle);
    assert.equal(await moves.innerText(), "1");
    await button("Resume").tap();
    await takePulses();
    for (const [from, to] of [[left, middle], [right, middle], [left, right], [middle, left], [middle, right], [left, right]]) {
        await tap(from);
        await tap(to);
    }
    await page.getByText("Victory!", { exact: true }).waitFor();
    assert.deepEqual(await takePulses(), [...Array(11).fill(15), [15, 65, 55]],
        "the final drop should be followed by the win pulse");
    assert.equal(await moves.innerText(), "7");
    await checkLayout(page, [".results h1", ".results h2", ".results button:first-child", ".results button:last-child"]);
    await page.setViewportSize({ width: 568, height: 320 });
    await button("Main menu").tap();
    await page.setViewportSize({ width: 320, height: 568 });
    await button("Scoreboard").tap();
    await page.getByText("Player1").tap();
    await page.getByText("Recent Games").waitFor();
    await checkLayout(page, ["main h1", "main button", "main h2"]);
});
