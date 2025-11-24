const Shift = require('../models/shift');
const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const { body, validationResult } = require('express-validator');
const Driver = require('../models/driver');
const Taxi = require('../models/taxi');

async function getAvailableTaxisForPeriod(startTime, endTime) {
    const overlappingShifts = await Shift.find({
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
    });

    const occupiedTaxiIds = overlappingShifts.map(shift => shift.taxi.toString());

    const availableTaxis = await Taxi.find({
        _id: { $nin: occupiedTaxiIds }
    });

    return availableTaxis;
}


exports.create_shift = asyncHandler(async (req, res, next) => {
    const { driver, startTime, endTime, taxi } = req.body;

    if (!mongoose.isValidObjectId(driver)) {
        return res.status(400).json({ error: "Invalid driver ID format." });
    }

    if (!mongoose.isValidObjectId(taxi)) {
        return res.status(400).json({ error: "Invalid taxi ID format." });
    }

    const now = new Date();

    if (new Date(endTime) <= new Date(startTime)) {
        return res.status(400).json({ error: "End time must be after start time." });
    }

    const overlappingDriverShifts = await Shift.find({
        driver,
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
    });

    if (overlappingDriverShifts.length > 0) {
        return res.status(409).json({ error: "Driver already has a shift during this time." });
    }

    const availableTaxis = await getAvailableTaxisForPeriod(startTime, endTime);

    const isTaxiAvailable = availableTaxis.some(t => t._id.toString() === taxi);

    if (!isTaxiAvailable) {
        return res.status(409).json({ error: "Taxi is not available during this time." });
    }

    const shift = new Shift({
        driver,
        startTime,
        endTime,
        taxi
    });

    await shift.save();

    res.status(201).json(shift);
});



exports.get_all_shifts = asyncHandler(async (req, res, next) => {
    const shifts = await Shift.find()
        .populate('driver')
        .populate('taxi');
    res.status(200).json(shifts);
}
);

exports.delete_all_shifts = asyncHandler(async (req, res, next) => {
    await Shift.deleteMany();
    res.status(200).json({ message: "All shifts deleted" });
}
);
exports.get_shift_by_id = asyncHandler(async (req, res, next) => {
    const shift = await Shift.findById(req.params.id)
        .populate('driver')
        .populate('taxi');

    if (!shift) {
        return res.status(404).json({ error: "Shift not found" });
    }

    res.status(200).json(shift);
}
);

exports.get_shift_by_driver = asyncHandler(async (req, res, next) => {
    const driverId = req.params.driverId;

    if (!mongoose.isValidObjectId(driverId)) {
        return res.status(400).json({ error: "Invalid driver ID format." });
    }

    const shifts = await Shift.find({ driver: driverId }).populate('taxi').populate('driver');

    if (shifts.length === 0) {
        return res.status(404).json({ error: "No shifts found for this driver" });
    }

    res.status(200).json(shifts);
}
);

exports.get_available_taxis = asyncHandler(async (req, res, next) => {
    const { startTime, endTime } = req.query;

    if (!startTime || !endTime) {
        return res.status(400).json({ error: "Start time and end time are required" });
    }

    const availableTaxis = await getAvailableTaxisForPeriod(startTime, endTime);
    res.status(200).json(availableTaxis);
});

