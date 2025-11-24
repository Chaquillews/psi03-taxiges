const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, validationResult } = require("express-validator");
const Trip = require("../models/trip");
const Client = require("../models/client");
const Shift = require("../models/shift");
const { addressValidators } = require("../models/address");

const tripStatus = ["Requested", "Canceled", "Accepted", "Confirmed", "Ongoing", "Finished"];

const tripStatusTextToCode = Object.fromEntries(
  tripStatus.map((status, index) => [status, index])
);

exports.get_all_trips = asyncHandler(async (req, res, next) => {
  const allTrips = await Trip.find().exec();
  res.status(200).json(allTrips);
});

exports.get_trip = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id))
    return res.status(400).json({ error: "Invalid trip ID format." });

  const trip = await Trip.findById(id).exec();
  if (!trip)
    return res.status(404).json({ error: "Trip not found." });

  res.status(200).json(trip);
});

exports.create_trip = [
  body('client').trim().notEmpty()
    .custom(value => mongoose.isValidObjectId(value))
    .withMessage("Invalid client ID format."),

  body('passengerCount').notEmpty()
    .isInt({ min: 1 })
    .withMessage("At least one passenger is required"),

  body('comfort').notEmpty()
    .isIn(['básico', 'luxuoso'])
    .withMessage('Comfort must be "básico" or "luxuoso"'),

  ...addressValidators('origin'),
  ...addressValidators('destination'),

  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const client = await Client.findById(req.body.client);
    if (!client)
      return res.status(404).json({ error: "Client not found." });

    const newTrip = new Trip({ statusCode: tripStatusTextToCode["Requested"], ...req.body });
    await newTrip.save();
    res.status(201).json(newTrip);
  })
];

exports.cancel_trip = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id))
    return res.status(400).json({ error: "Invalid trip ID format." });

  const trip = await Trip.findById(id).exec();
  if (!trip)
    return res.status(404).json({ error: "Trip not found." });

  if (["Canceled", "Confirmed", "Ongoing", "Finished"].includes(trip.status))
    return res.status(409).json({ error: `Cannot cancel trip with status ${trip.status}.` });

  trip.statusCode = tripStatusTextToCode["Canceled"];
  await trip.save();
  res.status(200).json(trip);
});

exports.accept_trip = [
  body('shift').trim().notEmpty()
    .custom(value => mongoose.isValidObjectId(value))
    .withMessage("Invalid shift ID format."),

  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const id = req.params.id;
    if (!mongoose.isValidObjectId(id))
      return res.status(400).json({ error: "Invalid trip ID format." });

    const trip = await Trip.findById(id).exec();
    if (!trip)
      return res.status(404).json({ error: "Trip not found." });

    if (trip.status != "Requested")
      return res.status(409).json({ error: `Cannot accept trip with status ${trip.status}.` });

    const shift = await Shift.findById(req.body.shift);
    if (!shift)
      return res.status(404).json({ error: "Shift not found." });

    trip.shift = req.body.shift;
    trip.statusCode = tripStatusTextToCode["Accepted"];
    await trip.save();
    res.status(200).json(trip);
  })
];

exports.confirm_trip = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id))
    return res.status(400).json({ error: "Invalid trip ID format." });

  const trip = await Trip.findById(id).exec();
  if (!trip)
    return res.status(404).json({ error: "Trip not found." });

  if (trip.status != "Accepted")
    return res.status(409).json({ error: `Cannot confirm trip with status ${trip.status}.` });

  trip.statusCode = tripStatusTextToCode["Confirmed"];
  await trip.save();
  res.status(200).json(trip);
});

exports.start_trip = [
  body('startTime').trim().notEmpty()
    .custom(value => !isNaN(new Date(value).getTime()))
    .withMessage("Invalid startTime format. Expected format: YYYY-MM-DDTHH:mm:ss.sssZ"),

  asyncHandler(async (req, res, next) => {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id))
      return res.status(400).json({ error: "Invalid trip ID format." });

    const trip = await Trip.findById(id).exec();
    if (!trip)
      return res.status(404).json({ error: "Trip not found." });

    if (trip.status != "Confirmed")
      return res.status(409).json({ error: `Cannot start trip with status ${trip.status}.` });

    const start = new Date(req.body.startTime);
    const shift = await Shift.findById(trip.shift);
    if (start < shift.startTime || start > shift.endTime)
      return res.status(409).json({ error: `Start time must be within shift range: ${shift.startTime} to ${shift.endTime}` });

    trip.startTime = start;
    trip.statusCode = tripStatusTextToCode["Ongoing"];
    await trip.save();
    res.status(200).json(trip);
  })
];

exports.end_trip = [
  body('endTime').trim().notEmpty()
    .custom(value => !isNaN(new Date(value).getTime()))
    .withMessage("Invalid endTime format. Expected format: YYYY-MM-DDTHH:mm:ss.sssZ"),

  body('distance').notEmpty()
    .isFloat({ min: 0 })
    .withMessage("Distance must be non-negative"),

  body('price').notEmpty()
    .isFloat({ min: 0.01 })
    .withMessage("Price must be greater than 0"),

  asyncHandler(async (req, res, next) => {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id))
      return res.status(400).json({ error: "Invalid trip ID format." });

    const trip = await Trip.findById(id).exec();
    if (!trip)
      return res.status(404).json({ error: "Trip not found." });

    if (trip.status != "Ongoing")
      return res.status(409).json({ error: `Cannot end trip with status ${trip.status}.` });

    const end = new Date(req.body.endTime);
    const start = trip.startTime;
    if (end <= start)
      return res.status(409).json({ error: "End time must be after start time." });

    trip.endTime = end;
    trip.distance = req.body.distance;
    trip.price = req.body.price;
    trip.statusCode = tripStatusTextToCode["Finished"];
    await trip.save();
    res.status(200).json(trip);
  })
];

exports.get_trips_by_timeframe = asyncHandler(async (req, res, next) => {
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({ error: "Both 'start' and 'end' query parameters are required." });
  }

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return res.status(400).json({
      error: "Invalid date format. Use ISO 8601 format (e.g., YYYY-MM-DDTHH:mm:ss.sssZ)"
    });
  }

  if (startDate > endDate) {
    return res.status(400).json({ error: "'start' must be before 'end'." });
  }

  const trips = await Trip.find({
    startTime: { $gte: startDate },
    endTime: { $lte: endDate }
  })
    .sort({ startTime: 1 })
    .populate('client', 'name')
    .exec();

  res.status(200).json(trips);
});

exports.get_trips_requested = asyncHandler(async (req, res, next) => {
  const allTrips = await Trip.find().exec();
  const requestedTrips = allTrips.filter(trip => trip.status === 'Requested');
  res.status(200).json(requestedTrips);
});

exports.get_trips_by_status = asyncHandler(async (req, res, next) => {
  const status = req.query.status;
  if (!status)
    return res.status(400).json({ error: "Status query parameter is required" });

  if (!tripStatus.includes(status))
    return res.status(400).json({ error: `Invalid status. Allowed values: ${tripStatus.join(", ")}` });

  const allTrips = await Trip.find().exec();
  const trips = allTrips.filter(trip => trip.status === status);
  res.status(200).json(trips);
});

exports.get_trips_by_shift = asyncHandler(async (req, res, next) => {
  const shiftId = req.params.shiftId;
  if (!shiftId)
    return res.status(400).json({ error: "Shift ID parameter is required." });

  const shift = await Shift.findById(shiftId);
  if (!shift)
    return res.status(404).json({ error: "Shift not found." });

  const trips = await Trip.find({ shift: shiftId }).exec();
  res.status(200).json(trips);
});
