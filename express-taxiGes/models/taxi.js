const mongoose = require("mongoose");
const { carModels } = require("../data/carModels");
const { plateRegexMap, getPlateFormat } = require("../data/plateValidation");

const TaxiSchema = new mongoose.Schema({

  plate: {
    type: String, required: true, unique: true, validate: {
      validator: function (v) {
        const format = getPlateFormat(this.year);
        const regex = plateRegexMap[format];
        return regex.test(v);
      },
      message: props => `Invalid plate. Expected format: ${getPlateFormat(props.instance.year)}`
    }
  },

  year: {
    type: Number, required: true, validate: [
      { validator: v => v >= 1956, message: 'Year must be 1956 or later.' },
      { validator: v => v <= new Date().getFullYear(), message: 'Year cannot be in the future.' }
    ]
  },

  brand: {
    type: String, required: true, validate: {
      validator: v => Object.keys(carModels).includes(v),
      message: props => `Brand '${props.value}' is not supported.`
    }
  },

  model: {
    type: String, required: true, validate: {
      validator: function (v) { return carModels[this.brand]?.includes(v); },
      message: props => `Model '${props.value}' is not valid for brand '${props.instance.brand}'.`
    }
  },

  comfort: { type: String, required: true, enum: ['básico', 'luxuoso'] },

}, { timestamps: true });

TaxiSchema.set("toJSON", {
  transform: (doc, ret) => {
    const { _id, __v, ...rest } = ret;
    return { id: _id, ...rest };
  }
});

module.exports = mongoose.model("Taxi", TaxiSchema);