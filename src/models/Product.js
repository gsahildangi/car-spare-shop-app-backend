const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      description: { type: String, default: "", trim: true },
      price: { type: Number, required: true },
      category: { type: String, required: true, trim: true },
      condition: { type: String, enum: ["new", "used"], default: "used" },
      stock: { type: Number, default: 0 },
      images: { type: [String], default: [] },
      brand: { type: String, default: "", trim: true },
      createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
  );
  module.exports = mongoose.model("Product", productSchema);