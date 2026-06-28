async function applyDynamicContent() {
  try {
    const [contentResponse, pagesResponse] = await Promise.all([
      fetch("/api/content"),
      fetch("/api/pages"),
    ]);

    if (contentResponse.ok) {
      const { content } = await contentResponse.json();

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
        } else {
          element.textContent = value;
        }
      });

      if (content["site.title"]) {
        document.title = content["site.title"];
      }
    }

    if (pagesResponse.ok) {
      const { pages } = await pagesResponse.json();
      const navTargets = document.querySelectorAll("[data-custom-nav]");
      navTargets.forEach((target) => {
        const navPages = pages.filter((page) => page.showInNav);
        const links = navPages
          .map(
            (page) =>
              `<a href="/p/${page.slug}">${page.navLabel || page.title}</a>`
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

  try {
    const response = await fetch(`/api/pages/${slug}`);
    if (!response.ok) {
      document.body.innerHTML =
        '<main class="page-shell"><section class="section-light"><h1>Page not found</h1><p><a href="/">Return home</a></p></section></main>';
      return;
    }

    const { page } = await response.json();
    document.title = `${page.title} | i-Axes`;

    const eyebrow = document.querySelector("[data-page-eyebrow]");
    const title = document.querySelector("[data-page-title]");
    const heroTitle = document.querySelector("[data-page-hero-title]");
    const body = document.querySelector("[data-page-body]");

    if (eyebrow) eyebrow.textContent = page.eyebrow || "Page";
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
