const mongoose = require("mongoose");

const CustomPageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    eyebrow: { type: String, default: "", trim: true },
    heroTitle: { type: String, default: "", trim: true },
    body: { type: String, default: "" },
    showInNav: { type: Boolean, default: false },
    navLabel: { type: String, default: "", trim: true },
    navOrder: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.CustomPage || mongoose.model("CustomPage", CustomPageSchema);
