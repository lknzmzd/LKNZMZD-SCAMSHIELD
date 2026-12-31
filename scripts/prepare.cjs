"use strict";
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
const files = ["index.html", "robots.txt", "sitemap.xml", "style.css", "analyzer.js", "app.js", "404.html", "_headers"];

function prepare() {
  // npm can run prepare during installation and again as the Pages build command.
  // Always start clean so stale files cannot become public on a later build.
  fs.rmSync(output, { recursive: true, force: true });
  fs.mkdirSync(output);
  for (const file of files) {
    const source = path.join(root, file);
    const stat = fs.lstatSync(source);
    if (!stat.isFile() || !stat.size) throw new Error("Missing or invalid site asset: " + file);
    fs.copyFileSync(source, path.join(output, file));
  }
  console.log("Prepared ScamShield for Cloudflare Pages in dist/");
  return output;
}

if (require.main === module) prepare();
module.exports = prepare;
