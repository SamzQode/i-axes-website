const fs = require("fs");
const path = require("path");
const { CONTENT_DEFAULTS_AR } = require("../lib/contentDefaults.ar");

const root = path.join(__dirname, "..");
const arDir = path.join(root, "ar");
const localesDir = path.join(root, "locales");
const pages = ["index.html", "about.html", "solutions.html", "solution.html", "contact.html"];

const PAGE_TITLE_KEYS = {
  "index.html": "site.title",
  "about.html": "aboutPage.meta.title",
  "solutions.html": "solutionsPage.meta.title",
  "contact.html": "contactPage.meta.title",
  "solution.html": "solutionPage.meta.title",
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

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

function injectLocaleScript(html) {
  if (html.includes("/locales/ar-content.js")) return html;
  return html.replace(
    '<script src="/i18n.js"></script>',
    '<script src="/locales/ar-content.js"></script>\n    <script src="/i18n.js"></script>'
  );
}

function bakeArabicContent(html, content, pageName) {
  let result = html.replace(/<html lang="en">/, '<html lang="ar" dir="rtl">');

  const titleKey = PAGE_TITLE_KEYS[pageName];
  if (titleKey && content[titleKey]) {
    result = result.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(content[titleKey])}</title>`);
  }

  result = result.replace(/<meta([^>]*data-content-key="([^"]+)"[^>]*)\/?>/gi, (match, attrs, key) => {
    const value = content[key];
    if (value == null) return match;
    if (/content="/i.test(attrs)) {
      return `<meta${attrs.replace(/content="[^"]*"/i, `content="${escapeAttr(value)}"`)}/>`;
    }
    return match;
  });

  result = result.replace(
    /<meta([^>]*name="description"[^>]*data-content-key="([^"]+)"[^>]*)\/?>/gi,
    (match, attrs, key) => {
      const value = content[key];
      if (value == null) return match;
      if (/content="/i.test(attrs)) {
        return `<meta${attrs.replace(/content="[^"]*"/i, `content="${escapeAttr(value)}"`)}/>`;
      }
      return `<meta${attrs} content="${escapeAttr(value)}"/>`;
    }
  );

  result = result.replace(
    /<(\w+)([^>]*data-content-key="([^"]+)"[^>]*data-content-attr="placeholder"[^>]*)\/?>/gi,
    (match, tag, attrs, key) => {
      const value = content[key];
      if (value == null) return match;
      if (/placeholder="/i.test(attrs)) {
        return `<${tag}${attrs.replace(/placeholder="[^"]*"/i, `placeholder="${escapeAttr(value)}"`)}>`;
      }
      return `<${tag}${attrs} placeholder="${escapeAttr(value)}">`;
    }
  );

  result = result.replace(
    /<(\w+)([^>]*data-content-attr="placeholder"[^>]*data-content-key="([^"]+)"[^>]*)\/?>/gi,
    (match, tag, attrs, key) => {
      const value = content[key];
      if (value == null) return match;
      if (/placeholder="/i.test(attrs)) {
        return `<${tag}${attrs.replace(/placeholder="[^"]*"/i, `placeholder="${escapeAttr(value)}"`)}>`;
      }
      return `<${tag}${attrs} placeholder="${escapeAttr(value)}">`;
    }
  );

  result = result.replace(/<option([^>]*data-content-key="([^"]+)"[^>]*)>[^<]*<\/option>/gi, (match, attrs, key) => {
    const value = content[key];
    if (value == null) return match;
    return `<option${attrs}>${escapeHtml(value)}</option>`;
  });

  result = result.replace(
    /<a([^>]*data-content-key="([^"]+)"[^>]*data-content-attr="href"[^>]*)>/gi,
    (match, attrs, key) => {
      const value = content[key];
      if (value == null) return match;
      return `<a${attrs.replace(/href="[^"]*"/i, `href="${escapeAttr(value)}"`)}>`;
    }
  );

  result = result.replace(
    /<(\w+)((?:\s[^>]*)?\sdata-content-key="([^"]+)"(?![^>]*data-content-attr)(?:\s[^>]*)?)>([\s\S]*?)<\/\1>/gi,
    (match, tag, attrs, key, inner) => {
      if (key.startsWith("social.")) return match;
      const value = content[key];
      if (value == null) return match;
      if (/<\w/i.test(inner.trim())) return match;
      return `<${tag}${attrs}>${escapeHtml(value.trim())}</${tag}>`;
    }
  );

  return result;
}

function writeLocaleBundles() {
  fs.mkdirSync(localesDir, { recursive: true });
  fs.writeFileSync(path.join(localesDir, "ar.json"), JSON.stringify(CONTENT_DEFAULTS_AR));
  fs.writeFileSync(
    path.join(localesDir, "ar-content.js"),
    `window.__LOCALE_CONTENT__=window.__LOCALE_CONTENT__||{};window.__LOCALE_CONTENT__.ar=${JSON.stringify(CONTENT_DEFAULTS_AR)};`
  );
}

writeLocaleBundles();
fs.mkdirSync(arDir, { recursive: true });

pages.forEach((page) => {
  const sourcePath = path.join(root, page);
  let html = fs.readFileSync(sourcePath, "utf8");
  html = toAbsoluteAssetPaths(html);
  fs.writeFileSync(sourcePath, html);

  let arHtml = injectBaseTag(html);
  arHtml = injectLocaleScript(arHtml);
  arHtml = bakeArabicContent(arHtml, CONTENT_DEFAULTS_AR, page);
  fs.writeFileSync(path.join(arDir, page), arHtml);
  console.log(`Updated ${page} and ar/${page}`);
});

console.log("Done — locale bundles, absolute paths, and baked Arabic pages generated.");
