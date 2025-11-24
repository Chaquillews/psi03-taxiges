const mongoose = require("mongoose");
const { body } = require("express-validator");

const AddressSchema = new mongoose.Schema({

  street: {
    type: String,
    trim: true,
    required: true,
    maxlength: [50, "Street must be at most 50 characters long."],
    validate: {
      validator: v => /^[A-Za-zÀ-ÖØ-öø-ÿ0-9\s.,'-]+$/.test(v),
      message: "Street contains invalid characters."
    }
  },

  door: {
    type: String,
    trim: true,
    validate: {
      validator: v => /^\d+[A-Z]?$/.test(v),
      message: "Door must be at least one digit, optionally followed by one uppercase letter."
    }
  },

  zipCode: {
    type: String,
    trim: true,
    required: true,
    validate: {
      validator: v => /^\d{4}-\d{3}$/.test(v),
      message: "Expected zip code format: 0000-000"
    }
  },

  locality: {
    type: String,
    trim: true,
    required: true,
    maxlength: [50, "Locality must be at most 50 characters long."],
    validate: {
      validator: v => /^[A-Za-zÀ-ÖØ-öø-ÿ0-9\s.,'-]+$/.test(v),
      message: "Locality contains invalid characters."
    }
  }

}, { _id: false });

const addressValidators = (address) => [
  body(`${address}.street`).trim().notEmpty()
    .isLength({ max: 50 })
    .withMessage(`${address} street must be at most 50 characters long.`)
    .matches(/^[A-Za-zÀ-ÖØ-öø-ÿ0-9\s.,'-]+$/)
    .withMessage(`${address} street contains invalid characters.`),

  body(`${address}.door`).optional()
    .matches(/^\d+[A-Z]?$/)
    .withMessage(`${address} door format invalid. Must be at least one digit, optionally followed by one uppercase letter.`),

  body(`${address}.zipCode`).trim()
    .matches(/^\d{4}-\d{3}$/)
    .withMessage(`${address} zipCode format invalid. Expected format: 0000-000`),

  body(`${address}.locality`).trim().notEmpty().withMessage(`${address} locality is required.`)
    .isLength({ max: 50 })
    .withMessage(`${address} locality must be at most 50 characters long.`)
    .matches(/^[A-Za-zÀ-ÖØ-öø-ÿ0-9\s.,'-]+$/)
    .withMessage(`${address} locality contains invalid characters.`),
];

module.exports = { AddressSchema, addressValidators };
