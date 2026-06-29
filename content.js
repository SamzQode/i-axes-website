function getLocale() {
  return window.iAxesI18n?.getLocale?.() || document.documentElement.lang || "en";
}

function localizeHref(path) {
  if (window.iAxesI18n?.withLocalePrefix) {
    return window.iAxesI18n.withLocalePrefix(path, getLocale());
  }
  return path;
}

function applyContentMap(content) {
  document.querySelectorAll("[data-content-key]").forEach((element) => {
    const value = content[element.dataset.contentKey];
    if (value == null) return;

    if (element.dataset.contentAttr === "placeholder") {
      element.placeholder = value;
    } else if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
      element.value = value;
    } else if (element.tagName === "A" && element.dataset.contentAttr === "href") {
      element.href = value;
    } else if (element.tagName === "META") {
      element.content = value;
    } else if (element.tagName === "OPTION") {
      element.textContent = value;
    } else {
      element.textContent = value;
    }
  });

  const titleKey = document.body?.dataset?.pageTitleKey;
  if (titleKey && content[titleKey]) {
    document.title = content[titleKey];
  } else if (content["site.title"]) {
    document.title = content["site.title"];
  }

  document.querySelectorAll("[data-sending-key]").forEach((element) => {
    const key = element.dataset.sendingKey;
    if (content[key]) element.dataset.sendingLabel = content[key];
  });

  window.iAxesI18n?.localizeStaticLinks?.();
  window.iAxesI18n?.injectLangSwitch?.();
}

async function fetchContentMap(locale) {
  if (window.__LOCALE_CONTENT__?.[locale]) {
    return { ...window.__LOCALE_CONTENT__[locale] };
  }

  try {
    const response = await fetch(`/api/content?locale=${locale}`);
    if (response.ok) {
      const data = await response.json();
      if (data.content && Object.keys(data.content).length > 0) {
        return data.content;
      }
    }
  } catch (_error) {
    /* fall through to static bundle */
  }

  if (locale === "ar") {
    try {
      const response = await fetch("/locales/ar.json");
      if (response.ok) {
        return await response.json();
      }
    } catch (_error) {
      /* no static bundle */
    }
  }

  return {};
}

async function applyDynamicContent() {
  try {
    const locale = getLocale();
    const [content, pagesResponse] = await Promise.all([
      fetchContentMap(locale),
      fetch("/api/pages"),
    ]);

    if (content && Object.keys(content).length > 0) {
      applyContentMap(content);
    }

    if (pagesResponse.ok) {
      const { pages } = await pagesResponse.json();
      const navTargets = document.querySelectorAll("[data-custom-nav]");
      navTargets.forEach((target) => {
        const navPages = pages.filter((page) => page.showInNav);
        const links = navPages
          .map(
            (page) =>
              `<a href="${localizeHref(`/p/${page.slug}`)}">${page.navLabel || page.title}</a>`
          )
          .join("");
        target.innerHTML = links;
      });
    }
  } catch (error) {
    console.warn("Could not load dynamic content:", error);
  }
}

async function loadCustomPage() {
  const slug = document.body.dataset.pageSlug;
  if (!slug) return;

  const locale = getLocale();

  try {
    const response = await fetch(`/api/pages/${slug}`);
    if (!response.ok) {
      const content = await fetchContentMap(locale);
      const notFound = content["ui.pageNotFound"] || "Page not found";
      const returnHome = content["ui.returnHome"] || "Return home";
      document.body.innerHTML = `<main class="page-shell"><section class="section-light"><h1>${notFound}</h1><p><a href="${localizeHref("/")}">${returnHome}</a></p></section></main>`;
      return;
    }

    const { page } = await response.json();
    document.title = `${page.title} | innovative axes`;

    const eyebrow = document.querySelector("[data-page-eyebrow]");
    const title = document.querySelector("[data-page-title]");
    const heroTitle = document.querySelector("[data-page-hero-title]");
    const body = document.querySelector("[data-page-body]");

    if (eyebrow) eyebrow.textContent = page.eyebrow || (locale === "ar" ? "صفحة" : "Page");
    if (title) title.textContent = page.title;
    if (heroTitle) heroTitle.textContent = page.heroTitle || page.title;
    if (body) body.innerHTML = page.body.replace(/\n/g, "<br />");
  } catch (error) {
    console.warn("Could not load custom page:", error);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await applyDynamicContent();
  await loadCustomPage();
});
