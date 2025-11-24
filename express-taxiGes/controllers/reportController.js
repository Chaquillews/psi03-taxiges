const Trip = require("../models/trip");
const Shift = require("../models/shift");
const Driver = require("../models/driver");
const Taxi = require("../models/taxi");
const mongoose = require("mongoose");

function parseTimeframe(req) {
    const { from, to } = req.query;
    const fromDate = from ? new Date(from) : new Date(0);
    const toDate = to ? new Date(to) : new Date();
    return { fromDate, toDate };
}

exports.driverSummary = async (req, res) => {
    const { fromDate, toDate } = parseTimeframe(req);

    try {
        const results = await Trip.aggregate([
            {
                $match: {
                    startTime: { $gte: fromDate, $lte: toDate },
                    endTime: { $ne: null }
                }
            },
            {
                $lookup: {
                    from: "shifts",
                    localField: "shift",
                    foreignField: "_id",
                    as: "shift"
                }
            },
            { $unwind: "$shift" },
            {
                $group: {
                    _id: "$shift.driver",
                    totalHours: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$endTime", "$startTime"] },
                                1000 * 60 * 60
                            ]
                        }
                    },
                    totalDistance: { $sum: "$distance" }
                }
            },
            { $sort: { totalHours: -1 } },
            {
                $lookup: {
                    from: "drivers",
                    localField: "_id",
                    foreignField: "_id",
                    as: "driver"
                }
            },
            { $unwind: "$driver" },

            // ➕ novo lookup para a pessoa
            {
                $lookup: {
                    from: "people",
                    localField: "driver.person",
                    foreignField: "_id",
                    as: "person"
                }
            },
            { $unwind: "$person" },

            {
                $project: {
                    driver: 1, // inclui o objeto driver completo
                    person: 1, // inclui o objeto pessoa completo
                    totalHours: 1,
                    totalDistance: 1
                }
            }
        ]);

        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to get driver summary" });
    }
};


exports.taxiSummary = async (req, res) => {
    const { fromDate, toDate } = parseTimeframe(req);

    try {
        const results = await Trip.aggregate([
            {
                $match: {
                    startTime: { $gte: fromDate, $lte: toDate },
                    endTime: { $ne: null }
                }
            },
            {
                $lookup: {
                    from: "shifts",
                    localField: "shift",
                    foreignField: "_id",
                    as: "shift"
                }
            },
            { $unwind: "$shift" },
            {
                $group: {
                    _id: "$shift.taxi",
                    totalHours: {
                        $sum: {
                            $divide: [
                                { $subtract: ["$endTime", "$startTime"] },
                                1000 * 60 * 60
                            ]
                        }
                    },
                    totalDistance: { $sum: "$distance" }
                }
            },
            { $sort: { totalHours: -1 } },
            {
                $lookup: {
                    from: "taxis",
                    localField: "_id",
                    foreignField: "_id",
                    as: "taxi"
                }
            },
            { $unwind: "$taxi" },
            {
                $project: {
                    taxi: 1,
                    totalHours: 1,
                    totalDistance: 1
                }
            }
        ]);

        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to get taxi summary" });
    }
};

exports.tripsByDriver = async (req, res) => {
    const { fromDate, toDate } = parseTimeframe(req);
    const { id: driverId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(driverId)) {
        return res.status(400).json({ error: "Invalid driverId" });
    }

    try {
        const trips = await Trip.aggregate([
            {
                $match: {
                    startTime: { $gte: fromDate, $lte: toDate },
                    endTime: { $ne: null }
                }
            },
            {
                $lookup: {
                    from: "shifts",
                    localField: "shift",
                    foreignField: "_id",
                    as: "shift"
                }
            },
            { $unwind: "$shift" },
            {
                $match: { "shift.driver": new mongoose.Types.ObjectId(driverId) }
            },
            {
                $project: {
                    _id: 0,
                    startTime: 1,
                    endTime: 1,
                    durationHours: {
                        $divide: [
                            { $subtract: ["$endTime", "$startTime"] },
                            1000 * 60 * 60
                        ]
                    },
                    distance: 1
                }
            },
            { $sort: { startTime: 1 } }
        ]);

        res.json(trips);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to get trips by driver" });
    }
};

exports.tripsByTaxi = async (req, res) => {
    const { fromDate, toDate } = parseTimeframe(req);
    const { id: taxiId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(taxiId)) {
        return res.status(400).json({ error: "Invalid taxiId" });
    }

    try {
        const trips = await Trip.aggregate([
            {
                $match: {
                    startTime: { $gte: fromDate, $lte: toDate },
                    endTime: { $ne: null }
                }
            },
            {
                $lookup: {
                    from: "shifts",
                    localField: "shift",
                    foreignField: "_id",
                    as: "shift"
                }
            },
            { $unwind: "$shift" },
            {
                $match: { "shift.taxi": new mongoose.Types.ObjectId(taxiId) }
            },
            {
                $project: {
                    _id: 0,
                    startTime: 1,
                    endTime: 1,
                    durationHours: {
                        $divide: [
                            { $subtract: ["$endTime", "$startTime"] },
                            1000 * 60 * 60
                        ]
                    },
                    distance: 1
                }
            },
            { $sort: { startTime: 1 } }
        ]);

        res.json(trips);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to get trips by taxi" });
    }
};
