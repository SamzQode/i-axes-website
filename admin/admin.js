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

async function initDashboardPage() {
  let unreadOnly = false;
  let selectedId = null;

  const inboxEl = $("#inbox-list");
  const detailEl = $("#submission-detail");
  const userEl = $("#admin-user");
  const allBtn = $("#filter-all");
  const unreadBtn = $("#filter-unread");

  async function ensureAuth() {
    const me = await api("/admin/auth/me");
    userEl.textContent = me.user.name;
  }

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
