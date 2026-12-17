// Prints cv-source/cv.html to public/cv/CV_RAZAFINDRAIBE.pdf with headless Chrome.
// Usage: npm run cv   (set CHROME=/path/to/chrome if it is not found)
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const candidates = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

const chrome = candidates.find((p) => existsSync(p));
if (!chrome) throw new Error("Chrome not found: set the CHROME environment variable.");

const src = pathToFileURL(resolve("cv-source/cv.html")).href;
const out = resolve("public/cv/CV_RAZAFINDRAIBE.pdf");

execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--allow-file-access-from-files",
  "--virtual-time-budget=3000",
  `--print-to-pdf=${out}`,
  src,
], { stdio: "ignore" });

console.log(`CV written to ${out}`);
