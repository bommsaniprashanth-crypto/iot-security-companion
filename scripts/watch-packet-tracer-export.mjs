#!/usr/bin/env node
/**
 * Watches a folder for packet-tracer-export.json and copies it to public/packet-tracer-export.json
 * so the Vite app can poll updated Packet Tracer exports without manual copy/paste.
 *
 * Usage:
 *   npm run pt:watch
 *   npm run pt:watch -- "C:\Users\Me\Documents\PTExports"
 *   PT_EXPORT_WATCH_DIR=C:\path\to\folder npm run pt:watch
 *
 * Default inbox (created if missing): <project>/pt-inbox/packet-tracer-export.json
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const DEST = path.join(projectRoot, "public", "packet-tracer-export.json");
const SOURCE_NAME = "packet-tracer-export.json";

const watchDir =
  process.argv[2]?.trim() ||
  process.env.PT_EXPORT_WATCH_DIR?.trim() ||
  path.join(projectRoot, "pt-inbox");

let debounce = null;

function copyExport() {
  const src = path.join(watchDir, SOURCE_NAME);
  if (!fs.existsSync(src)) {
    console.log(`[pt-watch] Waiting for file: ${src}`);
    return;
  }
  try {
    fs.copyFileSync(src, DEST);
    const stamp = new Date().toISOString();
    console.log(`[pt-watch] ${stamp} → copied to public/packet-tracer-export.json`);
  } catch (err) {
    console.error("[pt-watch] Copy failed:", err.message);
  }
}

function scheduleCopy() {
  if (debounce) clearTimeout(debounce);
  debounce = setTimeout(copyExport, 120);
}

if (!fs.existsSync(watchDir)) {
  fs.mkdirSync(watchDir, { recursive: true });
  console.log(`[pt-watch] Created inbox directory:\n  ${watchDir}`);
  console.log(`[pt-watch] Drop ${SOURCE_NAME} here after exporting from Packet Tracer.`);
}

console.log(`[pt-watch] Watching: ${watchDir}`);
console.log(`[pt-watch] Destination: ${DEST}`);
copyExport();

try {
  fs.watch(watchDir, { persistent: true }, (event, filename) => {
    const name = filename?.toString?.() ?? "";
    if (!name || name === SOURCE_NAME) {
      scheduleCopy();
    }
  });
} catch (err) {
  console.error("[pt-watch] fs.watch failed:", err.message);
  process.exit(1);
}
