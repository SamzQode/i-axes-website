const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const arDir = path.join(root, "ar");
const pages = ["index.html", "about.html", "solutions.html", "solution.html", "contact.html"];

function toAbsoluteAssetPaths(html) {
  return html
    .replace(/\bhref="assets\//g, 'href="/assets/')
    .replace(/\bsrc="assets\//g, 'src="/assets/')
    .replace(/\bhref="styles\.css/g, 'href="/styles.css')
    .replace(/\bsrc="i18n\.js"/g, 'src="/i18n.js"')
    .replace(/\bsrc="content\.js"/g, 'src="/content.js"')
    .replace(/\bsrc="media\.js"/g, 'src="/media.js"')
    .replace(/\bsrc="script\.js"/g, 'src="/script.js"')
    .replace(/\bsrc="solution-detail\.js"/g, 'src="/solution-detail.js"')
    .replace(/\bhref="about\.html/g, 'href="/about.html')
    .replace(/\bhref="solutions\.html/g, 'href="/solutions.html')
    .replace(/\bhref="solution\.html/g, 'href="/solution.html')
    .replace(/\bhref="contact\.html/g, 'href="/contact.html')
    .replace(/\bhref="index\.html/g, 'href="/');
}

function injectBaseTag(html) {
  if (html.includes('<base href="/"')) return html;
  return html.replace(
    '<meta charset="UTF-8" />',
    '<meta charset="UTF-8" />\n    <base href="/" />'
  );
}

fs.mkdirSync(arDir, { recursive: true });

pages.forEach((page) => {
  const sourcePath = path.join(root, page);
  let html = fs.readFileSync(sourcePath, "utf8");
  html = toAbsoluteAssetPaths(html);
  fs.writeFileSync(sourcePath, html);

  const arHtml = injectBaseTag(html);
  fs.writeFileSync(path.join(arDir, page), arHtml);
  console.log(`Updated ${page} and ar/${page}`);
});

console.log("Done — root pages use absolute paths; /ar mirrors generated.");
