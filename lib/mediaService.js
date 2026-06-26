const { MEDIA_SLOTS, getSlotByKey } = require("./mediaSlots");
const { connectMongo } = require("./mongodb");
const Media = require("./models/Media");
const { deleteStoredFile } = require("./storage");

async function getPublicMediaMap() {
  await connectMongo();
  const records = await Media.find().lean();
  const byKey = Object.fromEntries(records.map((record) => [record.key, record]));

  const slots = {};
  for (const slot of MEDIA_SLOTS) {
    const custom = byKey[slot.key];
    slots[slot.key] = {
      key: slot.key,
      label: slot.label,
      category: slot.category,
      url: custom ? custom.url : slot.fallback,
      alt: custom?.alt || slot.label,
      isCustom: Boolean(custom),
    };
  }

  return { slots, items: Object.values(slots) };
}

async function listAdminMedia() {
  await connectMongo();
  const records = await Media.find().sort({ updatedAt: -1 }).lean();
  const byKey = Object.fromEntries(records.map((record) => [record.key, record]));

  return MEDIA_SLOTS.map((slot) => {
    const custom = byKey[slot.key];
    return {
      key: slot.key,
      label: slot.label,
      category: slot.category,
      fallback: slot.fallback,
      url: custom ? custom.url : slot.fallback,
      alt: custom?.alt || slot.label,
      isCustom: Boolean(custom),
      id: custom?._id?.toString() || null,
      filename: custom?.filename || null,
      mimeType: custom?.mimeType || null,
      size: custom?.size || null,
      updatedAt: custom?.updatedAt || null,
    };
  });
}

async function upsertMediaForSlot({ key, label, alt, category, url, filename, storagePath, mimeType, size }) {
  await connectMongo();
  const existing = await Media.findOne({ key });

  if (existing) {
    deleteStoredFile(existing.storagePath);
    existing.label = label;
    existing.alt = alt;
    existing.category = category;
    existing.url = url;
    existing.filename = filename;
    existing.storagePath = storagePath;
    existing.mimeType = mimeType;
    existing.size = size;
    await existing.save();
    return existing;
  }

  return Media.create({
    key,
    label,
    alt,
    category,
    url,
    filename,
    storagePath,
    mimeType,
    size,
  });
}

async function resetMediaSlot(key) {
  await connectMongo();
  const existing = await Media.findOne({ key });
  if (!existing) return null;

  deleteStoredFile(existing.storagePath);
  await existing.deleteOne();
  return true;
}

module.exports = {
  getSlotByKey,
  MEDIA_SLOTS,
  getPublicMediaMap,
  listAdminMedia,
  upsertMediaForSlot,
  resetMediaSlot,
};
