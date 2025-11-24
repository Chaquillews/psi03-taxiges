const Pricing = require("../models/pricing");
const asyncHandler = require("express-async-handler");

exports.get_pricing = asyncHandler(async (req, res) => {
  const latest = await Pricing.findOne().sort({ createdAt: -1 });
  if (!latest) {
    return res.status(404).json({ error: "Pricing config not found" });
  }
  res.status(200).json(latest);
});

exports.set_pricing = asyncHandler(async (req, res) => {
  const { basic, luxury, night } = req.body;

  if (basic <= 0 || luxury <= 0 || night < 0) {
    return res.status(400).json({ error: "Invalid pricing values" });
  }

  const newPricing = new Pricing({ basic, luxury, night });
  await newPricing.save();

  res.status(201).json(newPricing);
});