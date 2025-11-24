const mongoose = require("mongoose");
const Person = require("./person");

const ClientSchema = new mongoose.Schema({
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
  }
});

ClientSchema.virtual("nif").get(function () {
  return this.person?.nif;
});

ClientSchema.virtual("name").get(function () {
  return this.person?.name;
});

ClientSchema.virtual("gender").get(function () {
  return this.person?.gender;
});

ClientSchema.set("toJSON", {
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
  },
});

module.exports = mongoose.model("Client", ClientSchema);