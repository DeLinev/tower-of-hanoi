import { expect, it } from "vitest";
import { formatTime } from "./format.utils";

it.each([
    [0, "00m 00s"],
    [9, "00m 09s"],
    [59, "00m 59s"],
    [60, "01m 00s"],
    [125, "02m 05s"],
    [3600, "60m 00s"],
] as const)("formats %i seconds as %s", (seconds, expected) => {
    expect(formatTime(seconds)).toBe(expected);
});
