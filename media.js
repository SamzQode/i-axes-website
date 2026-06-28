async function applyDynamicMedia() {
  try {
    const response = await fetch("/api/media");
    if (!response.ok) return;

    const { slots } = await response.json();

    document.querySelectorAll("[data-media-key]").forEach((element) => {
      const media = slots[element.dataset.mediaKey];
      if (!media) return;

      if (element.classList.contains("hero-slide")) {
        element.style.backgroundImage = `url("${media.url}")`;
        return;
      }

      if (element.tagName === "IMG") {
        element.src = media.url;
        if (media.alt) {
          element.alt = media.alt;
        }
      }

      if (element.tagName === "LINK") {
        element.href = media.url;
      }

      if (element.classList.contains("portfolio-card-media")) {
        element.style.setProperty("--media-bg", `url("${media.url}")`);
      }
    });
  } catch (error) {
    console.warn("Could not load dynamic media:", error);
  }
}

document.addEventListener("DOMContentLoaded", applyDynamicMedia);
