const mongoose = require('mongoose');
const Driver = require('./driver');
const Taxi = require('./taxi');

const ShiftSchema = new mongoose.Schema({
    driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Driver',
        required: true,
        validate: {
            validator: async function (v) {
                return await Driver.exists({ _id: v });
            },
            message: props => `Driver with ID '${props.value}' does not exist.`
        }
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true,
        validate: [
            {
                validator: function (v) {
                    return v > this.startTime;
                },
                message: props => `End time '${props.value}' must be after start time '${this.startTime}'.`
            },
            {
                validator: function (v) {
                    const durationMs = v - this.startTime;
                    return durationMs <= 8 * 60 * 60 * 1000;
                },
                message: props => `Shift duration must not exceed 8 hours.`
            }
        ]
    },

    taxi: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Taxi',
        required: true,
        validate: {
            validator: async function (v) {
                return await Taxi.exists({ _id: v });
            },
            message: props => `Taxi with ID '${props.value}' does not exist.`
        }
    }
}, { timestamps: true });

ShiftSchema.set("toJSON", {
    transform: (doc, ret) => {
        const { _id, __v, ...rest } = ret;
        return { id: _id, ...rest };
    }
});

module.exports = mongoose.model('Shift', ShiftSchema);
