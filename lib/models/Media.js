const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "general" },
    url: { type: String, required: true },
    filename: { type: String, required: true },
    storagePath: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Media || mongoose.model("Media", mediaSchema);
