const mongoose = require("mongoose");

const pricingSchema = new mongoose.Schema({
  basic: { type: Number, required: true },
  luxury: { type: Number, required: true },
  night: { type: Number, required: true }
}, { timestamps: true });

const Pricing = mongoose.model("Pricing", pricingSchema);

module.exports = Pricing;