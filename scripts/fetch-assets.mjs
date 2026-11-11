// Downloads the images used by the current site into /public/images so the
// new build does not depend on remote hosts. Run: npm run assets
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ASSETS = [
  ["https://nafisbd.com/nafis-mahmud-ayon.png", "profile.png"],
  ["https://nafisbd.com/real-estate.png", "projects/real-estate.png"],
  ["https://nafisbd.com/travel-bangladesh.png", "projects/travel-bangladesh.png"],
  ["https://nafisbd.com/real-estate-homez.png", "projects/real-estate-landing.png"],
  ["https://nafisbd.com/airbnb-nafisbd.png", "projects/airbnb-landing.png"],
  ["https://nafisbd.com/envobyte.png", "projects/envobyte.png"],
  ["https://nafisbd.com/aspect-ui-logo.png", "projects/aspect-ui-logo.png"],
  ["https://nafisbd.com/aspect-ui.png", "projects/aspect-ui.png"],
  [
    "https://comboblocks.com/wp-content/uploads/2024/10/comboblocks-logo-1.png",
    "projects/comboblocks.png",
  ],
  [
    "https://blog-x-ui.vercel.app/Screenshot%202024-08-30%20135950.png",
    "projects/blog-x-ui-1.png",
  ],
  [
    "https://blog-x-ui.vercel.app/Screenshot%202024-08-30%20140049.png",
    "projects/blog-x-ui-2.png",
  ],
];

const root = path.resolve("public/images");

for (const [url, file] of ASSETS) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const out = path.join(root, file);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, buf);
    console.log(`✓ ${file} (${Math.round(buf.length / 1024)} KB)`);
  } catch (err) {
    console.warn(`✗ ${file} — ${err.message}`);
  }
}

console.log("\nDone. Update src/data/content.ts image paths to /images/... and");
console.log("remove remotePatterns from next.config.ts when ready.");
