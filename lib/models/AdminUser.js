const mongoose = require("mongoose");

const adminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.AdminUser || mongoose.model("AdminUser", adminUserSchema);
