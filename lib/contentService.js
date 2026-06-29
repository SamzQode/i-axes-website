const SiteContent = require("./models/SiteContent");
const CustomPage = require("./models/CustomPage");
const { connectMongo } = require("./mongodb");
const { CONTENT_DEFAULTS, CONTENT_GROUPS } = require("./contentDefaults");
const { CONTENT_DEFAULTS_AR } = require("./contentDefaults.ar");

function getBaseDefaults(locale = "en") {
  return locale === "ar" ? { ...CONTENT_DEFAULTS_AR } : { ...CONTENT_DEFAULTS };
}

async function ensureContentSeeded() {
  await connectMongo();
  const count = await SiteContent.countDocuments();
  if (count > 0) return;

  const entries = Object.entries(CONTENT_DEFAULTS).map(([key, value]) => ({ key, value }));
  await SiteContent.insertMany(entries);
}

async function getPublicContentMap(locale = "en") {
  const content = getBaseDefaults(locale);

  if (locale !== "en") {
    return content;
  }

  try {
    await ensureContentSeeded();
    const rows = await SiteContent.find().lean();
    rows.forEach((row) => {
      content[row.key] = row.value;
    });
  } catch (error) {
    console.warn("MongoDB unavailable, using English defaults:", error.message);
  }

  return content;
}

async function getAdminContentGroups() {
  await ensureContentSeeded();
  const rows = await SiteContent.find().lean();
  const values = { ...CONTENT_DEFAULTS };
  rows.forEach((row) => {
    values[row.key] = row.value;
  });

  return CONTENT_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    fields: group.keys.map((key) => ({
      key,
      label: key,
      value: values[key] ?? "",
    })),
  }));
}

async function updateContentFields(updates) {
  await connectMongo();

  const operations = Object.entries(updates).map(([key, value]) =>
    SiteContent.findOneAndUpdate(
      { key },
      { key, value: String(value ?? "") },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
  );

  await Promise.all(operations);
  return getPublicContentMap();
}

async function listPublicPages() {
  await connectMongo();
  return CustomPage.find({ published: true })
    .sort({ navOrder: 1, title: 1 })
    .select("slug title eyebrow heroTitle body showInNav navLabel navOrder")
    .lean();
}

async function listAdminPages() {
  await connectMongo();
  return CustomPage.find().sort({ navOrder: 1, title: 1 }).lean();
}

async function getPageBySlug(slug) {
  await connectMongo();
  return CustomPage.findOne({ slug: String(slug).trim().toLowerCase(), published: true }).lean();
}

async function createPage(payload) {
  await connectMongo();
  return CustomPage.create({
    slug: String(payload.slug).trim().toLowerCase(),
    title: String(payload.title).trim(),
    eyebrow: payload.eyebrow ? String(payload.eyebrow).trim() : "",
    heroTitle: payload.heroTitle ? String(payload.heroTitle).trim() : "",
    body: payload.body ? String(payload.body) : "",
    showInNav: Boolean(payload.showInNav),
    navLabel: payload.navLabel ? String(payload.navLabel).trim() : "",
    navOrder: Number(payload.navOrder || 0),
    published: payload.published !== false,
  });
}

async function updatePage(id, payload) {
  await connectMongo();
  const page = await CustomPage.findByIdAndUpdate(
    id,
    {
      ...(payload.slug != null ? { slug: String(payload.slug).trim().toLowerCase() } : {}),
      ...(payload.title != null ? { title: String(payload.title).trim() } : {}),
      ...(payload.eyebrow != null ? { eyebrow: String(payload.eyebrow).trim() } : {}),
      ...(payload.heroTitle != null ? { heroTitle: String(payload.heroTitle).trim() } : {}),
      ...(payload.body != null ? { body: String(payload.body) } : {}),
      ...(payload.showInNav != null ? { showInNav: Boolean(payload.showInNav) } : {}),
      ...(payload.navLabel != null ? { navLabel: String(payload.navLabel).trim() } : {}),
      ...(payload.navOrder != null ? { navOrder: Number(payload.navOrder) } : {}),
      ...(payload.published != null ? { published: Boolean(payload.published) } : {}),
    },
    { new: true }
  ).lean();

  return page;
}

async function deletePage(id) {
  await connectMongo();
  return CustomPage.findByIdAndDelete(id);
}

module.exports = {
  CONTENT_GROUPS,
  getBaseDefaults,
  ensureContentSeeded,
  getPublicContentMap,
  getAdminContentGroups,
  updateContentFields,
  listPublicPages,
  listAdminPages,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage,
};
