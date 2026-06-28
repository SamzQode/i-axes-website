const API = "/api";

function $(selector, root = document) {
  return root.querySelector(selector);
}

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    credentials: "same-origin",
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || "Request failed");
  }

  return data;
}

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function bindAuthForm({ formId, submitPath, onSuccess }) {
  const form = document.getElementById(formId);
  const errorEl = document.getElementById("error");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const submitButton = form.querySelector("button[type='submit']");
    submitButton.disabled = true;

    try {
      await api(submitPath, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      onSuccess();
    } catch (error) {
      errorEl.textContent = error.message;
    } finally {
      submitButton.disabled = false;
    }
  });
}

async function initLoginPage() {
  const setup = await api("/admin/setup");
  if (setup.needsSetup) {
    window.location.href = "/admin/setup";
    return;
  }

  try {
    await api("/admin/auth/me");
    window.location.href = "/admin";
    return;
  } catch {
    // not logged in
  }

  bindAuthForm({
    formId: "login-form",
    submitPath: "/admin/auth/login",
    onSuccess: () => {
      window.location.href = "/admin";
    },
  });
}

async function initSetupPage() {
  const setup = await api("/admin/setup");
  if (!setup.needsSetup) {
    window.location.href = "/admin/login";
    return;
  }

  bindAuthForm({
    formId: "setup-form",
    submitPath: "/admin/setup",
    onSuccess: () => {
      window.location.href = "/admin";
    },
  });
}

async function uploadMedia(formData) {
  const response = await fetch("/api/admin/media", {
    method: "POST",
    body: formData,
    credentials: "same-origin",
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Upload failed");
  }

  return data;
}

async function initMediaPage() {
  const slotSelect = $("#media-slot");
  const mediaGrid = $("#media-grid");
  const uploadForm = $("#media-upload-form");
  const uploadError = $("#media-upload-error");
  const uploadSuccess = $("#media-upload-success");
  const uploadButton = $("#media-upload-button");

  async function loadMedia() {
    const data = await api("/admin/media");
    slotSelect.innerHTML = data.items
      .map(
        (item) =>
          `<option value="${item.key}">${item.label}${item.isCustom ? " (custom)" : ""}</option>`
      )
      .join("");

    mediaGrid.innerHTML = data.items
      .map(
        (item) => `
          <article class="media-card">
            <img src="${item.url}" alt="${item.alt}" />
            <div class="media-card-body">
              <strong>${item.label}</strong>
              <span>${item.category}</span>
              <small>${item.isCustom ? "Custom upload" : "Default asset"}</small>
              ${
                item.isCustom
                  ? `<button class="secondary reset-media" data-key="${item.key}">Reset to default</button>`
                  : ""
              }
            </div>
          </article>
        `
      )
      .join("");

    mediaGrid.querySelectorAll(".reset-media").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!window.confirm("Reset this image to the default asset?")) return;
        await api(`/admin/media/${button.dataset.key}`, { method: "DELETE" });
        await loadMedia();
      });
    });
  }

  uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    uploadError.textContent = "";
    uploadSuccess.textContent = "";

    const fileInput = $("#media-file");
    if (!fileInput.files?.length) {
      uploadError.textContent = "Choose an image file first.";
      return;
    }

    const formData = new FormData();
    formData.append("key", slotSelect.value);
    formData.append("alt", $("#media-alt").value);
    formData.append("file", fileInput.files[0]);

    uploadButton.disabled = true;
    uploadButton.textContent = "Uploading...";

    try {
      await uploadMedia(formData);
      uploadSuccess.textContent = "Image uploaded successfully.";
      uploadForm.reset();
      await loadMedia();
    } catch (error) {
      uploadError.textContent = error.message;
    } finally {
      uploadButton.disabled = false;
      uploadButton.textContent = "Upload and replace";
    }
  });

  await loadMedia();
}

async function initContentPage() {
  const groupList = $("#content-group-list");
  const contentForm = $("#content-form");
  const groupTitle = $("#content-group-title");
  const saveButton = $("#save-content");
  const messageEl = $("#content-message");
  let groups = [];
  let activeGroupId = null;
  let dirty = false;

  function markDirty() {
    dirty = true;
    saveButton.disabled = false;
  }

  function renderGroupButtons() {
    groupList.innerHTML = groups
      .map(
        (group) =>
          `<button type="button" class="content-group-button ${
            group.id === activeGroupId ? "active" : ""
          }" data-id="${group.id}">${group.label}</button>`
      )
      .join("");

    groupList.querySelectorAll(".content-group-button").forEach((button) => {
      button.addEventListener("click", () => {
        activeGroupId = button.dataset.id;
        renderActiveGroup();
        renderGroupButtons();
      });
    });
  }

  function renderActiveGroup() {
    const group = groups.find((item) => item.id === activeGroupId);
    if (!group) {
      contentForm.innerHTML = '<p class="empty">Select a section to edit site text.</p>';
      groupTitle.textContent = "Select a section";
      saveButton.disabled = true;
      return;
    }

    groupTitle.textContent = group.label;
    contentForm.innerHTML = group.fields
      .map(
        (field) => `
          <label>
            ${field.label}
            ${
              field.value.length > 120
                ? `<textarea name="${field.key}" rows="4">${escapeHtml(field.value)}</textarea>`
                : `<input type="text" name="${field.key}" value="${escapeHtml(field.value)}" />`
            }
          </label>
        `
      )
      .join("");

    contentForm.querySelectorAll("input, textarea").forEach((input) => {
      input.addEventListener("input", markDirty);
    });

    dirty = false;
    saveButton.disabled = true;
  }

  saveButton.addEventListener("click", async () => {
    messageEl.textContent = "";
    const updates = Object.fromEntries(new FormData(contentForm).entries());
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
      await api("/admin/content", {
        method: "PUT",
        body: JSON.stringify({ updates }),
      });
      messageEl.textContent = "Content saved.";
      dirty = false;
      const data = await api("/admin/content");
      groups = data.groups;
      renderActiveGroup();
    } catch (error) {
      messageEl.textContent = error.message;
    } finally {
      saveButton.textContent = "Save changes";
      saveButton.disabled = !dirty;
    }
  });

  const data = await api("/admin/content");
  groups = data.groups;
  activeGroupId = groups[0]?.id || null;
  renderGroupButtons();
  renderActiveGroup();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function initPagesPage() {
  const pagesList = $("#pages-list");
  const pageForm = $("#page-form");
  const pageError = $("#page-form-error");
  const pageSuccess = $("#page-form-success");
  const deleteButton = $("#delete-page-button");
  let pages = [];
  let selectedId = null;

  function clearMessages() {
    pageError.textContent = "";
    pageSuccess.textContent = "";
  }

  function fillForm(page) {
    $("#page-id").value = page?.id || "";
    $("#page-slug").value = page?.slug || "";
    $("#page-title-input").value = page?.title || "";
    $("#page-eyebrow").value = page?.eyebrow || "";
    $("#page-hero-title").value = page?.heroTitle || "";
    $("#page-body").value = page?.body || "";
    $("#page-show-nav").checked = Boolean(page?.showInNav);
    $("#page-nav-label").value = page?.navLabel || "";
    $("#page-nav-order").value = page?.navOrder ?? 0;
    $("#page-published").checked = page?.published !== false;
    deleteButton.disabled = !page?.id;
  }

  function renderPagesList() {
    if (!pages.length) {
      pagesList.innerHTML = '<p class="empty">No custom pages yet.</p>';
      return;
    }

    pagesList.innerHTML = pages
      .map(
        (page) => `
          <button type="button" class="page-list-item ${page.id === selectedId ? "active" : ""}" data-id="${page.id}">
            <strong>${page.title}</strong>
            <span>/p/${page.slug}</span>
          </button>
        `
      )
      .join("");

    pagesList.querySelectorAll(".page-list-item").forEach((button) => {
      button.addEventListener("click", () => {
        selectedId = button.dataset.id;
        const page = pages.find((item) => item.id === selectedId);
        fillForm(page);
        renderPagesList();
      });
    });
  }

  async function loadPages() {
    const data = await api("/admin/pages");
    pages = data.pages;
    if (!selectedId && pages[0]) {
      selectedId = pages[0].id;
      fillForm(pages[0]);
    }
    renderPagesList();
  }

  $("#new-page-button").addEventListener("click", () => {
    selectedId = null;
    fillForm(null);
    renderPagesList();
  });

  pageForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessages();

    const payload = Object.fromEntries(new FormData(pageForm).entries());
    payload.showInNav = $("#page-show-nav").checked;
    payload.published = $("#page-published").checked;
    payload.navOrder = Number(payload.navOrder || 0);

    try {
      if (payload.id) {
        await api(`/admin/pages/${payload.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        const created = await api("/admin/pages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        selectedId = created.page.id;
      }

      pageSuccess.textContent = "Page saved.";
      await loadPages();
    } catch (error) {
      pageError.textContent = error.message;
    }
  });

  deleteButton.addEventListener("click", async () => {
    const id = $("#page-id").value;
    if (!id || !window.confirm("Delete this page?")) return;

    clearMessages();
    try {
      await api(`/admin/pages/${id}`, { method: "DELETE" });
      selectedId = null;
      fillForm(null);
      await loadPages();
      pageSuccess.textContent = "Page deleted.";
    } catch (error) {
      pageError.textContent = error.message;
    }
  });

  await loadPages();
  if (!selectedId) fillForm(null);
}

async function initDashboardPage() {
  let unreadOnly = false;
  let selectedId = null;
  let mediaInitialized = false;
  let contentInitialized = false;
  let pagesInitialized = false;

  const inboxEl = $("#inbox-list");
  const detailEl = $("#submission-detail");
  const userEl = $("#admin-user");
  const allBtn = $("#filter-all");
  const unreadBtn = $("#filter-unread");
  const pageTitle = $("#page-title");
  const submissionsView = $("#view-submissions");
  const contentView = $("#view-content");
  const pagesView = $("#view-pages");
  const mediaView = $("#view-media");
  const tabSubmissions = $("#tab-submissions");
  const tabContent = $("#tab-content");
  const tabPages = $("#tab-pages");
  const tabMedia = $("#tab-media");

  const titles = {
    submissions: "Contact submissions",
    content: "Site content",
    pages: "Custom pages",
    media: "Media library",
  };

  async function ensureAuth() {
    const me = await api("/admin/auth/me");
    userEl.textContent = me.user.name;
  }

  function showView(view) {
    submissionsView.hidden = view !== "submissions";
    contentView.hidden = view !== "content";
    pagesView.hidden = view !== "pages";
    mediaView.hidden = view !== "media";

    tabSubmissions.classList.toggle("active", view === "submissions");
    tabContent.classList.toggle("active", view === "content");
    tabPages.classList.toggle("active", view === "pages");
    tabMedia.classList.toggle("active", view === "media");
    pageTitle.textContent = titles[view];
  }

  tabSubmissions.addEventListener("click", () => showView("submissions"));
  tabContent.addEventListener("click", async () => {
    showView("content");
    if (!contentInitialized) {
      await initContentPage();
      contentInitialized = true;
    }
  });
  tabPages.addEventListener("click", async () => {
    showView("pages");
    if (!pagesInitialized) {
      await initPagesPage();
      pagesInitialized = true;
    }
  });
  tabMedia.addEventListener("click", async () => {
    showView("media");
    if (!mediaInitialized) {
      await initMediaPage();
      mediaInitialized = true;
    }
  });

  async function loadSubmissions() {
    const data = await api(`/admin/submissions?unread=${unreadOnly ? "true" : "false"}`);
    allBtn.textContent = `All (${data.pagination.total})`;
    unreadBtn.textContent = `Unread (${data.unreadCount})`;

    if (!data.submissions.length) {
      inboxEl.innerHTML = '<p class="empty">No submissions yet.</p>';
      detailEl.innerHTML = '<p class="empty">Select a submission to view details.</p>';
      return;
    }

    if (!selectedId || !data.submissions.some((item) => item.id === selectedId)) {
      selectedId = data.submissions[0].id;
    }

    inboxEl.innerHTML = data.submissions
      .map(
        (item) => `
          <button class="inbox-item ${item.id === selectedId ? "active" : ""}" data-id="${item.id}">
            <strong>${item.name}${item.read ? "" : '<span class="badge">New</span>'}</strong>
            <span>${item.email}</span>
            <small>${formatDate(item.createdAt)}</small>
          </button>
        `
      )
      .join("");

    inboxEl.querySelectorAll(".inbox-item").forEach((button) => {
      button.addEventListener("click", () => {
        selectedId = button.dataset.id;
        loadSubmissions();
      });
    });

    const selected = data.submissions.find((item) => item.id === selectedId);
    if (!selected) return;

    detailEl.innerHTML = `
      <div class="detail-panel">
        <h2>${selected.name}</h2>
        <p class="muted">${formatDate(selected.createdAt)}</p>
        <div class="detail-actions">
          <button id="toggle-read">${selected.read ? "Mark unread" : "Mark read"}</button>
          <button class="secondary" id="delete-submission">Delete</button>
        </div>
        <dl class="detail-grid">
          <div><dt>Email</dt><dd><a href="mailto:${selected.email}">${selected.email}</a></dd></div>
          <div><dt>Phone</dt><dd>${selected.phone || "Not provided"}</dd></div>
          <div><dt>Service</dt><dd>${selected.service || "Not provided"}</dd></div>
        </dl>
        <div class="message-body">
          <strong>Message</strong>
          <p>${selected.message}</p>
        </div>
      </div>
    `;

    $("#toggle-read").addEventListener("click", async () => {
      await api(`/admin/submissions/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ read: !selected.read }),
      });
      await loadSubmissions();
    });

    $("#delete-submission").addEventListener("click", async () => {
      if (!window.confirm("Delete this submission?")) return;
      await api(`/admin/submissions/${selected.id}`, { method: "DELETE" });
      selectedId = null;
      await loadSubmissions();
    });
  }

  $("#logout").addEventListener("click", async () => {
    await api("/admin/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  });

  allBtn.addEventListener("click", async () => {
    unreadOnly = false;
    allBtn.classList.add("active");
    unreadBtn.classList.remove("active");
    await loadSubmissions();
  });

  unreadBtn.addEventListener("click", async () => {
    unreadOnly = true;
    unreadBtn.classList.add("active");
    allBtn.classList.remove("active");
    await loadSubmissions();
  });

  try {
    await ensureAuth();
    allBtn.classList.add("active");
    await loadSubmissions();
  } catch {
    window.location.href = "/admin/login";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "login") initLoginPage();
  if (page === "setup") initSetupPage();
  if (page === "dashboard") initDashboardPage();
});
