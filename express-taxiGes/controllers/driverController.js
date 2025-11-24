const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, validationResult } = require("express-validator");
const Person = require("../models/person");
const Driver = require('../models/driver');
const Shift = require('../models/shift');
const { addressValidators } = require("../models/address");

exports.list_drivers = asyncHandler(async (req, res, next) => {
  const drivers = await Driver.find().populate("person").sort({ createdAt: -1 }).exec();
  const results = await Promise.all(
    drivers.map(async driver => {
      const requestedTaxi = await Shift.exists({ driver: driver.id });
      return { ...driver.toJSON(), requestedTaxi };
    })
  );
  res.status(200).json(results);
});

exports.get_driver = asyncHandler(async (req, res, next) => {
  const id = req.params.id;

  // Validate ID format before querying the database
  if (!mongoose.isValidObjectId(id))
    return res.status(400).json({ error: "Invalid client ID format." });

  const driver = await Driver.findById(id).populate("person").exec();
  if (!driver)
    return res.status(404).json({ error: "Driver not found." });

  res.status(200).json(driver);
});

exports.search_driver_by_nif = [
  // Validate and sanitize NIF
  body('nif').notEmpty()
    .matches(/^\d{9}$/)
    .withMessage("NIF must be a positive number with 9 digits"),

  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { nif } = req.body;
    const person = await Person.findOne({ nif }).exec();
    if (!person)
      return res.status(404).json({ error: "Driver not found." });

    const driver = await Driver.findOne({ person: person._id }).populate("person");
    if (!driver)
      return res.status(404).json({ error: "Driver not found." });

    res.status(200).json(driver);
  })
];

exports.create_driver = [
  // Validate "gender"
  body('gender').notEmpty()
    .isIn(["feminino", "masculino"])
    .withMessage('Gender must be "feminino" or "masculino"'),

  // Validate "nif"
  body('nif').notEmpty()
    .matches(/^\d{9}$/)
    .withMessage("NIF must be a positive number with 9 digits"),

  // Validate and sanitize "name"
  body('name').trim().notEmpty()
    .notEmpty().withMessage('Name is required')
    .matches(/^[A-Za-zÀ-ÿ\s'.-]+$/).withMessage('Name can only contain letters, spaces, hyphens, and apostrophes')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),

  // Validate birth year
  body('birthYear').notEmpty()
    .isInt({ max: new Date().getFullYear() - 18 })
    .withMessage('The driver must be at least 18 years old.'),

  // Validate license
  body('license').notEmpty().isNumeric(),

  ...addressValidators('address'),

  // Process request after validation
  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    // Validate license number (must be unique)
    const licenseExists = await Driver.findOne({ license: req.body.license });
    if (licenseExists)
      return res.status(409).json({ error: "Driver with this license number already exists." });

    const { name, gender, nif, ...rest } = req.body;

    // Check if the person already exists
    let person = await Person.findOne({ nif });
    if (!person)
      person = await Person.create({ name, gender, nif });

    // Check if the driver already exists
    const existingDriver = await Driver.findOne({ person: person._id });
    if (existingDriver)
      return res.status(409).json({ error: "Driver already exists with this NIF." });

    // Create and save the new driver
    const newDriver = new Driver({ person: person._id, ...rest });
    await newDriver.save();
    await newDriver.populate("person");
    return res.status(201).json(newDriver);
  })
];

exports.delete_driver = async (req, res) => {
  const driverId = req.params.id;

  if (!mongoose.isValidObjectId(driverId))
    return res.status(400).json({ error: "ID de motorista inválido." });

  const driver = await Driver.findById(driverId);
  if (!driver)
    return res.status(404).json({ error: "Motorista não encontrado." });

  const existingShifts = await Shift.find({ driver: driverId });
  if (existingShifts.length > 0) {
    return res.status(400).json({
      error: "O motorista não pode ser removido pois já participou em um ou mais turnos."
    });
  }

  await Driver.findByIdAndDelete(driverId);

  res.status(200).json({ message: "Motorista removido com sucesso." });
};

exports.update_driver = [
  // Validate gender
  body('gender').notEmpty()
    .isIn(["feminino", "masculino"])
    .withMessage('Gender must be "feminino" or "masculino"'),

  // Validate NIF
  body('nif').notEmpty()
    .matches(/^\d{9}$/)
    .withMessage("NIF must be a positive number with 9 digits"),

  // Validate name
  body('name').trim().notEmpty()
    .matches(/^[A-Za-zÀ-ÿ\s'.-]+$/).withMessage('Name can only contain letters, spaces, hyphens, and apostrophes')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),

  // Validate birth year
  body('birthYear').notEmpty()
    .isInt({ max: new Date().getFullYear() - 18 })
    .withMessage('The driver must be at least 18 years old.'),

  // Validate license
  body('license').notEmpty().isNumeric(),

  ...addressValidators('address'),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const driverId = req.params.id;
    const { name, gender, nif, license, birthYear, address } = req.body;

    const driver = await Driver.findById(driverId).populate('person');
    if (!driver)
      return res.status(404).json({ error: 'Driver not found.' });

    const licenseConflict = await Driver.findOne({ license, _id: { $ne: driverId } });
    if (licenseConflict)
      return res.status(409).json({ error: 'Another driver with this license number already exists.' });

    const personWithNif = await Person.findOne({ nif, _id: { $ne: driver.person._id } });
    if (personWithNif)
      return res.status(409).json({ error: 'Another person with this NIF already exists.' });

    const person = await Person.findByIdAndUpdate(
      driver.person._id,
      { name, gender, nif },
      { new: true }
    );

    driver.license = license;
    driver.birthYear = birthYear;
    driver.address = address;
    await driver.save();

    const updatedDriver = await driver.populate('person');
    return res.status(200).json(updatedDriver);
  })
];
