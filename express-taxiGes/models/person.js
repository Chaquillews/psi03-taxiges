const mongoose = require("mongoose");

const PersonSchema = new mongoose.Schema({
  nif: {
    type: Number, required: true, unique: true, validate: {
      validator: v=> /^\d{9}$/.test(v),
      message: "Invalid NIF. It must have 9 digits and be positive.",
    },
  },
  name: { type: String, required: true },
  gender: { type: String, required: true, enum: ['feminino', 'masculino'] }
});

PersonSchema.set("toJSON", {
  transform: (doc, ret) => {
    const { _id, __v, ...rest } = ret;
    return { id: _id, ...rest };
  }
});

module.exports = mongoose.model("Person", PersonSchema);