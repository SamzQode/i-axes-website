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

async function initDashboardPage() {
  let unreadOnly = false;
  let selectedId = null;
  let mediaInitialized = false;

  const inboxEl = $("#inbox-list");
  const detailEl = $("#submission-detail");
  const userEl = $("#admin-user");
  const allBtn = $("#filter-all");
  const unreadBtn = $("#filter-unread");
  const pageTitle = $("#page-title");
  const submissionsView = $("#view-submissions");
  const mediaView = $("#view-media");
  const tabSubmissions = $("#tab-submissions");
  const tabMedia = $("#tab-media");

  async function ensureAuth() {
    const me = await api("/admin/auth/me");
    userEl.textContent = me.user.name;
  }

  function showView(view) {
    const isMedia = view === "media";
    submissionsView.hidden = isMedia;
    mediaView.hidden = !isMedia;
    tabSubmissions.classList.toggle("active", !isMedia);
    tabMedia.classList.toggle("active", isMedia);
    pageTitle.textContent = isMedia ? "Media library" : "Contact submissions";
  }

  tabSubmissions.addEventListener("click", () => showView("submissions"));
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
