const express = require("express");
const { connectMongo } = require("../lib/mongodb");
const ContactSubmission = require("../lib/models/ContactSubmission");
const AdminUser = require("../lib/models/AdminUser");
const {
  SESSION_COOKIE,
  authenticateAdmin,
  createSessionToken,
  getSessionCookieOptions,
  getSessionFromRequest,
  hashPassword,
  requireAdminSession,
} = require("../lib/auth");
const { upload } = require("../lib/upload");
const {
  getPublicMediaMap,
  listAdminMedia,
  upsertMediaForSlot,
  resetMediaSlot,
  getSlotByKey,
  MEDIA_SLOTS,
} = require("../lib/mediaService");
const {
  getPublicContentMap,
  getAdminContentGroups,
  updateContentFields,
  listPublicPages,
  listAdminPages,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage,
} = require("../lib/contentService");

const router = express.Router();

function required(value) {
  return value != null && String(value).trim().length > 0;
}

router.get("/health", async (_req, res) => {
  try {
    if (!process.env.MONGODB_URI) {
      return res.status(503).json({ ok: false, error: "MONGODB_URI is not configured" });
    }

    await connectMongo();
    return res.json({ ok: true, database: "connected" });
  } catch (error) {
    console.error("Health check failed:", error);
    return res.status(503).json({
      ok: false,
      error: error instanceof Error ? error.message : "Database connection failed",
    });
  }
});

router.post("/contact", async (req, res) => {
  const { name, email, phone, company, service, message } = req.body;

  if (!required(name) || !required(email) || !required(service) || !required(message)) {
    return res.status(400).json({ message: "Please fill the required fields." });
  }

  try {
    await connectMongo();
    await ContactSubmission.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : undefined,
      company: company ? String(company).trim() : undefined,
      service: String(service).trim(),
      message: String(message).trim(),
    });

    return res.json({ message: "Thank you for contacting us." });
  } catch (error) {
    console.error("Contact submission failed:", error);
    return res.status(500).json({
      message: "We could not send the message right now. Please try again later.",
    });
  }
});

router.get("/admin/setup", async (_req, res) => {
  try {
    await connectMongo();
    const count = await AdminUser.countDocuments();
    return res.json({ needsSetup: count === 0 });
  } catch (error) {
    console.error("Admin setup check failed:", error);
    return res.status(500).json({ error: "Setup check failed" });
  }
});

router.post("/admin/setup", async (req, res) => {
  try {
    await connectMongo();
    const count = await AdminUser.countDocuments();
    if (count > 0) {
      return res.status(403).json({ error: "Admin account already exists" });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    const user = await AdminUser.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash: await hashPassword(String(password)),
    });

    const token = await createSessionToken(user);
    res.cookie(SESSION_COOKIE, token, getSessionCookieOptions());

    return res.json({
      success: true,
      user: { id: user._id.toString(), name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Admin setup failed:", error);
    return res.status(500).json({ error: "Setup failed" });
  }
});

router.post("/admin/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await authenticateAdmin(String(email), String(password));
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = await createSessionToken(user);
    res.cookie(SESSION_COOKIE, token, getSessionCookieOptions());

    return res.json({
      success: true,
      user: { id: user._id.toString(), name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Admin login failed:", error);
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/admin/auth/logout", (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  return res.json({ success: true });
});

router.get("/admin/auth/me", async (req, res) => {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ authenticated: false });
  }

  return res.json({ authenticated: true, user: session });
});

router.get("/admin/submissions", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    await connectMongo();

    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
    const unreadOnly = req.query.unread === "true";
    const skip = (page - 1) * limit;
    const filter = unreadOnly ? { read: false } : {};

    const [submissions, total, unreadCount] = await Promise.all([
      ContactSubmission.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ContactSubmission.countDocuments(filter),
      ContactSubmission.countDocuments({ read: false }),
    ]);

    return res.json({
      submissions: submissions.map((item) => ({
        id: item._id.toString(),
        name: item.name,
        email: item.email,
        phone: item.phone ?? null,
        service: item.service ?? null,
        message: item.message,
        read: item.read,
        createdAt: item.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    });
  } catch (error) {
    console.error("Failed to load submissions:", error);
    return res.status(500).json({ error: "Failed to load submissions" });
  }
});

router.patch("/admin/submissions/:id", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    await connectMongo();
    const submission = await ContactSubmission.findByIdAndUpdate(
      req.params.id,
      { read: Boolean(req.body.read) },
      { new: true }
    ).lean();

    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    return res.json({
      submission: {
        id: submission._id.toString(),
        name: submission.name,
        email: submission.email,
        phone: submission.phone ?? null,
        service: submission.service ?? null,
        message: submission.message,
        read: submission.read,
        createdAt: submission.createdAt,
      },
    });
  } catch (error) {
    console.error("Failed to update submission:", error);
    return res.status(500).json({ error: "Failed to update submission" });
  }
});

router.delete("/admin/submissions/:id", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    await connectMongo();
    const submission = await ContactSubmission.findByIdAndDelete(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Failed to delete submission:", error);
    return res.status(500).json({ error: "Failed to delete submission" });
  }
});

router.get("/content", async (req, res) => {
  try {
    const locale = req.query.locale === "ar" ? "ar" : "en";
    const content = await getPublicContentMap(locale);
    return res.json({ content, locale });
  } catch (error) {
    console.error("Failed to load content:", error);
    return res.status(500).json({ error: "Failed to load content" });
  }
});

router.get("/pages", async (_req, res) => {
  try {
    const pages = await listPublicPages();
    return res.json({
      pages: pages.map((page) => ({
        slug: page.slug,
        title: page.title,
        eyebrow: page.eyebrow,
        heroTitle: page.heroTitle,
        showInNav: page.showInNav,
        navLabel: page.navLabel || page.title,
        navOrder: page.navOrder,
      })),
    });
  } catch (error) {
    console.error("Failed to load pages:", error);
    return res.status(500).json({ error: "Failed to load pages" });
  }
});

router.get("/pages/:slug", async (req, res) => {
  try {
    const page = await getPageBySlug(req.params.slug);
    if (!page) {
      return res.status(404).json({ error: "Page not found" });
    }

    return res.json({
      page: {
        slug: page.slug,
        title: page.title,
        eyebrow: page.eyebrow,
        heroTitle: page.heroTitle,
        body: page.body,
      },
    });
  } catch (error) {
    console.error("Failed to load page:", error);
    return res.status(500).json({ error: "Failed to load page" });
  }
});

router.get("/admin/content", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const groups = await getAdminContentGroups();
    return res.json({ groups });
  } catch (error) {
    console.error("Failed to load admin content:", error);
    return res.status(500).json({ error: "Failed to load content" });
  }
});

router.put("/admin/content", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const updates = req.body?.updates;
    if (!updates || typeof updates !== "object") {
      return res.status(400).json({ error: "Updates object is required" });
    }

    const content = await updateContentFields(updates);
    return res.json({ success: true, content });
  } catch (error) {
    console.error("Failed to update content:", error);
    return res.status(500).json({ error: "Failed to update content" });
  }
});

router.get("/admin/pages", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const pages = await listAdminPages();
    return res.json({
      pages: pages.map((page) => ({
        id: page._id.toString(),
        slug: page.slug,
        title: page.title,
        eyebrow: page.eyebrow,
        heroTitle: page.heroTitle,
        body: page.body,
        showInNav: page.showInNav,
        navLabel: page.navLabel,
        navOrder: page.navOrder,
        published: page.published,
        updatedAt: page.updatedAt,
      })),
    });
  } catch (error) {
    console.error("Failed to load admin pages:", error);
    return res.status(500).json({ error: "Failed to load pages" });
  }
});

router.post("/admin/pages", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { slug, title } = req.body;
    if (!slug || !title) {
      return res.status(400).json({ error: "Slug and title are required" });
    }

    const page = await createPage(req.body);
    return res.json({
      page: {
        id: page._id.toString(),
        slug: page.slug,
        title: page.title,
        eyebrow: page.eyebrow,
        heroTitle: page.heroTitle,
        body: page.body,
        showInNav: page.showInNav,
        navLabel: page.navLabel,
        navOrder: page.navOrder,
        published: page.published,
      },
    });
  } catch (error) {
    console.error("Failed to create page:", error);
    if (error?.code === 11000) {
      return res.status(409).json({ error: "A page with this slug already exists" });
    }
    return res.status(500).json({ error: "Failed to create page" });
  }
});

router.patch("/admin/pages/:id", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const page = await updatePage(req.params.id, req.body);
    if (!page) {
      return res.status(404).json({ error: "Page not found" });
    }

    return res.json({
      page: {
        id: page._id.toString(),
        slug: page.slug,
        title: page.title,
        eyebrow: page.eyebrow,
        heroTitle: page.heroTitle,
        body: page.body,
        showInNav: page.showInNav,
        navLabel: page.navLabel,
        navOrder: page.navOrder,
        published: page.published,
      },
    });
  } catch (error) {
    console.error("Failed to update page:", error);
    if (error?.code === 11000) {
      return res.status(409).json({ error: "A page with this slug already exists" });
    }
    return res.status(500).json({ error: "Failed to update page" });
  }
});

router.delete("/admin/pages/:id", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const page = await deletePage(req.params.id);
    if (!page) {
      return res.status(404).json({ error: "Page not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Failed to delete page:", error);
    return res.status(500).json({ error: "Failed to delete page" });
  }
});

router.get("/media", async (_req, res) => {
  try {
    const data = await getPublicMediaMap();
    return res.json(data);
  } catch (error) {
    console.error("Failed to load media:", error);
    return res.status(500).json({ error: "Failed to load media" });
  }
});

router.get("/media/slots", (_req, res) => {
  return res.json({ slots: MEDIA_SLOTS });
});

router.get("/admin/media", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const items = await listAdminMedia();
    return res.json({ items });
  } catch (error) {
    console.error("Failed to load admin media:", error);
    return res.status(500).json({ error: "Failed to load media" });
  }
});

router.post("/admin/media", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  upload.single("file")(req, res, async (uploadError) => {
    if (uploadError) {
      return res.status(400).json({ error: uploadError.message || "Upload failed" });
    }

    try {
      const key = String(req.body.key || "").trim();
      const alt = String(req.body.alt || "").trim();
      const slot = getSlotByKey(key);

      if (!slot) {
        return res.status(400).json({ error: "Invalid media slot selected" });
      }

      if (!req.file) {
        return res.status(400).json({ error: "Image file is required" });
      }

      const url = `/uploads/${req.file.filename}`;
      const record = await upsertMediaForSlot({
        key: slot.key,
        label: slot.label,
        alt: alt || slot.label,
        category: slot.category,
        url,
        filename: req.file.filename,
        storagePath: req.file.path,
        mimeType: req.file.mimetype,
        size: req.file.size,
      });

      return res.json({
        success: true,
        media: {
          id: record._id.toString(),
          key: record.key,
          label: record.label,
          alt: record.alt,
          category: record.category,
          url: record.url,
          filename: record.filename,
          mimeType: record.mimeType,
          size: record.size,
          updatedAt: record.updatedAt,
        },
      });
    } catch (error) {
      console.error("Media upload failed:", error);
      return res.status(500).json({ error: "Media upload failed" });
    }
  });
});

router.delete("/admin/media/:key", async (req, res) => {
  const session = await requireAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const slot = getSlotByKey(req.params.key);
    if (!slot) {
      return res.status(404).json({ error: "Media slot not found" });
    }

    await resetMediaSlot(slot.key);
    return res.json({ success: true, key: slot.key, fallback: slot.fallback });
  } catch (error) {
    console.error("Failed to reset media slot:", error);
    return res.status(500).json({ error: "Failed to reset media slot" });
  }
});

module.exports = router;
