const mongoose = require("mongoose");
const { AddressSchema } = require("./address");

const tripStatus = {
  0: "Requested",
  1: "Canceled",
  2: "Accepted",
  3: "Confirmed",
  4: "Ongoing",
  5: "Finished"
};

const TripSchema = new mongoose.Schema({

  statusCode: {
    type: Number,
    required: true,
    enum: Object.keys(tripStatus).map(Number)
  },

  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Client",
    required: true
  },

  comfort: {
    type: String,
    required: true,
    enum: ['básico', 'luxuoso']
  },

  passengerCount: {
    type: Number,
    required: true,
    min: [1, "At least one passenger is required"]
  },

  origin: {
    type: AddressSchema,
    required: true
  },

  destination: {
    type: AddressSchema,
    required: true
  },

  shift: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shift'
  },

  startTime: {
    type: Date,
    validate: {
      validator: function (v) {
        return !this.endTime || v < this.endTime;
      },
      message: "Start time must be before end time."
    }
  },

  endTime: {
    type: Date,
    validate: {
      validator: function (v) {
        return !this.startTime || v >= this.startTime;
      },
      message: "End time must be after start time."
    }
  },

  distance: {
    type: Number,
    min: [0, "Distance must be non-negative"],
  },

  price: {
    type: Number,
    min: [0.01, "Price must be greater than 0"]
  }

}, { timestamps: true });

TripSchema.virtual('status').get(function () {
  return tripStatus[this.statusCode];
});

TripSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    const { _id, __v, statusCode, status, ...rest } = ret;
    return { id: _id, status, ...rest };
  }
});

module.exports = mongoose.model("Trip", TripSchema);
