const mongoose = require("mongoose");
const Person = require("./person");
const { AddressSchema } = require("./address");

const DriverSchema = new mongoose.Schema({

  person: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Person',
    required: true,
    unique: true,
    validate: {
      validator: async function (v) {
        return await Person.exists({ _id: v });
      },
      message: props => `Person with ID '${props.value}' does not exist.`
    }
  },

  birthYear: {
    type: Number, required: true, validate: {
      validator: v => v <= new Date().getFullYear() - 18,
      message: 'Driver must be at least 18 years old.'
    }
  },

  license: { type: Number, required: true, unique: true },

  address: {
    type: AddressSchema,
    required: true
  }

}, { timestamps: true });

DriverSchema.virtual("nif").get(function () {
  return this.person?.nif;
});

DriverSchema.virtual("name").get(function () {
  return this.person?.name;
});

DriverSchema.virtual("gender").get(function () {
  return this.person?.gender;
});

DriverSchema.set("toJSON", {
  transform: (doc, ret) => {
    const { _id, __v, person, ...rest } = ret;
    if (person && typeof person === 'object' && person.nif)
      return {
        id: _id,
        nif: person.nif,
        name: person.name,
        gender: person.gender,
        ...rest
      };

    return { id: _id, personId: person, ...rest };
  }
});

module.exports = mongoose.model("Driver", DriverSchema);
