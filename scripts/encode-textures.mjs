// Run with Node and FFmpeg (libwebp) when the source material maps change.
// The outputs are checked in so npm ci and normal builds need no media tools.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";

mkdirSync("public/textures", { recursive: true });
for (const [name, source, size] of [
    ["wood", "Wood027", 1024],
    ["metal", "Metal055A", 512],
    ["plastic", "Plastic010", 512],
]) {
    const id = source + "_2K-JPG";
    const maps = ["Color", "NormalGL", "Roughness"];
    if (name === "metal") maps.push("Metalness");

    for (const map of maps) {
        execFileSync("ffmpeg", [
            "-loglevel", "error", "-y", "-i", `assets/source-textures/${id}/${id}_${map}.jpg`,
            "-vf", `scale=${size}:${size}:flags=lanczos`,
            "-c:v", "libwebp", "-quality", "90",
            `public/textures/${name}-${map}.webp`,
        ]);
    }
}
