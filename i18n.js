(function initI18n() {
  function isArabicPath(pathname) {
    return pathname === "/ar" || pathname.startsWith("/ar/");
  }

  function getLocale() {
    return isArabicPath(window.location.pathname) ? "ar" : "en";
  }

  function stripArPrefix(pathname) {
    if (pathname === "/ar") return "/";
    if (pathname.startsWith("/ar/")) return pathname.slice(3) || "/";
    return pathname;
  }

  function withLocalePrefix(href, locale) {
    if (!href || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return href;
    }
    if (href.startsWith("#")) return href;

    const [pathPart, hash = ""] = href.split("#");
    const [basePath, query = ""] = pathPart.split("?");
    let normalized = basePath;

    if (normalized.startsWith("/ar/")) normalized = normalized.slice(3) || "/";
    else if (normalized === "/ar") normalized = "/";
    if (!normalized.startsWith("/")) normalized = `/${normalized}`;

    const prefixed = locale === "ar" ? (normalized === "/" ? "/ar" : `/ar${normalized}`) : normalized;
    return `${prefixed}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
  }

  function localizeStaticLinks() {
    const locale = getLocale();
    document.querySelectorAll("a[href]").forEach((anchor) => {
      if (anchor.closest(".lang-switch") || anchor.dataset.noLocale === "true") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("/admin")) return;

      const localized = withLocalePrefix(href, locale);
      if (localized !== href) anchor.setAttribute("href", localized);
    });
  }

  function buildLangSwitch() {
    const locale = getLocale();
    const currentPath = window.location.pathname;
    const englishPath = stripArPrefix(currentPath);
    const arabicPath = englishPath === "/" ? "/ar" : `/ar${englishPath}`;
    const search = window.location.search;

    return `
      <div class="lang-switch" aria-label="Language">
        <a href="${englishPath}${search}" lang="en" hreflang="en" data-no-locale="true"${locale === "en" ? ' aria-current="true" class="is-active"' : ""} data-content-key="nav.lang.en">EN</a>
        <span class="lang-switch-divider" aria-hidden="true">|</span>
        <a href="${arabicPath}${search}" lang="ar" hreflang="ar" data-no-locale="true"${locale === "ar" ? ' aria-current="true" class="is-active"' : ""} data-content-key="nav.lang.ar">AR</a>
      </div>
    `;
  }

  function injectLangSwitch() {
    document.querySelectorAll("[data-lang-switch]").forEach((target) => {
      target.innerHTML = buildLangSwitch();
    });
  }

  function applyDocumentLocale() {
    const locale = getLocale();
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }

  applyDocumentLocale();

  window.iAxesI18n = {
    getLocale,
    withLocalePrefix,
    localizeStaticLinks,
    injectLangSwitch,
    applyDocumentLocale,
  };

  document.addEventListener("DOMContentLoaded", () => {
    localizeStaticLinks();
    injectLangSwitch();
  });
})();
