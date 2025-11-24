const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, validationResult } = require("express-validator");
const Taxi = require("../models/taxi");
const Shift = require("../models/shift");
const Trip = require("../models/trip");
const { carModels } = require('../data/carModels');
const { plateRegexMap, getPlateFormat } = require('../data/plateValidation');

exports.list_taxis = asyncHandler(async (req, res, next) => {
  const taxis = await Taxi.find().sort({ createdAt: -1 }).exec();
  const results = await Promise.all(
    taxis.map(async taxi => {
      const usedInShift = !!(await Shift.exists({ taxi: taxi.id }));
      const shiftIds = await Shift.find({ taxi: taxi.id }).distinct('_id');
      const usedInTrip = !!(await Trip.exists({ shift: { $in: shiftIds } }));
      return { ...taxi.toJSON(), usedInShift, usedInTrip };
    })
  );
  res.status(200).json(results);
});

exports.get_taxi = asyncHandler(async (req, res, next) => {
  const id = req.params.id;

  if (!mongoose.isValidObjectId(id))
    return res.status(400).json({ error: "Invalid taxi ID format." });

  const taxi = await Taxi.findById(id).exec();
  if (!taxi)
    return res.status(404).json({ error: "Taxi not found." });

  res.status(200).json(taxi);
});

exports.delete_taxi = asyncHandler(async (req, res, next) => {
  const id = req.params.id;

  const shiftUsingTaxi = await Shift.findOne({ taxi: id });
  if (shiftUsingTaxi)
    return res.status(400).json({ error: 'Este táxi está associado a um turno e não pode ser removido.' });

  const deletedTaxi = await Taxi.findByIdAndDelete(id);
  if (!deletedTaxi)
    return res.status(404).json({ error: 'Táxi não encontrado.' });

  res.status(200).json({ message: 'Táxi removido com sucesso.' });
});

exports.create_taxi = [
  // Validate "confort"
  body('comfort').isIn(['básico', 'luxuoso'])
    .withMessage('Comfort must be "básico" or "luxuoso"'),

  // Validate and sanitize "brand"
  body('brand').trim().notEmpty()
    .custom(value => Object.keys(carModels).includes(value))
    .withMessage('Brand not recognized'),

  // Validate and sanitize "model"
  body('model').trim().notEmpty()
    .custom((value, { req }) => {
      const models = carModels[req.body.brand];
      return models && models.includes(value);
    })
    .withMessage('Model not valid for selected brand'),

  // Validate "year"
  body('year').notEmpty()
    .isInt({ min: 1956, max: new Date().getFullYear() })
    .withMessage(`Year must be between 1956 and ${new Date().getFullYear()}`),

  // Validate and sanitize "plate"
  body('plate').trim().notEmpty().toUpperCase()
    .custom((plate, { req }) => {
      const year = req.body.year;
      const format = getPlateFormat(year);
      const regex = new RegExp(plateRegexMap[format]);
      if (!regex.test(plate))
        throw new Error(`Plate format is invalid for year ${year}. Expected: ${format}`);

      return true;
    }),

  // Process request after validation
  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const existingTaxi = await Taxi.findOne({ plate: req.body.plate });
    if (existingTaxi)
      return res.status(409).json({ error: 'Taxi already exists with this plate.' });

    const newTaxi = new Taxi(req.body);
    await newTaxi.save();
    res.status(201).json(newTaxi);
  })
];

exports.update_taxi = [
  body('comfort').optional().isIn(['básico', 'luxuoso'])
    .withMessage('Comfort must be "básico" or "luxuoso"'),

  body('brand').optional().trim().notEmpty()
    .custom(value => Object.keys(carModels).includes(value))
    .withMessage('Brand not recognized'),

  body('model').optional().trim().notEmpty()
    .custom(async (value, { req }) => {
      let brand = req.body.brand;
      if (!brand) {
        const taxi = await Taxi.findById(req.params.id);
        if (!taxi) throw new Error('Taxi not found for model validation.');
        brand = taxi.brand;
      }

      const models = carModels[brand];
      if (!models || !models.includes(value))
        throw new Error('Model not valid for selected brand');

      return true;
    }),

  body('year').optional()
    .isInt({ min: 1956, max: new Date().getFullYear() })
    .withMessage(`Year must be between 1956 and ${new Date().getFullYear()}`)
    .bail()
    .custom(async (year, { req }) => {
      const taxi = await Taxi.findById(req.params.id);
      if (!taxi) throw new Error('Taxi not found for year validation.');

      if (!req.body.plate) {
        const format = getPlateFormat(year);
        const regex = new RegExp(plateRegexMap[format]);
        if (!regex.test(taxi.plate))
          throw new Error(`Existing plate format is invalid for new year ${year}. Expected: ${format}`);
      }

      return true;
    }),

  body('plate').optional().trim().toUpperCase()
    .custom(async (plate, { req }) => {
      const taxi = await Taxi.findById(req.params.id);
      if (!taxi) throw new Error('Taxi not found for plate validation.');

      const year = req.body.year || taxi.year;
      const format = getPlateFormat(year);
      const regex = new RegExp(plateRegexMap[format]);
      if (!regex.test(plate))
        throw new Error(`Plate format is invalid for year ${year}. Expected: ${format}`);

      const taxiWithPlate = await Taxi.findOne({ plate: plate });
      if (taxiWithPlate && taxiWithPlate.id.toString() !== req.params.id)
        throw new Error('Another taxi already exists with this plate.');

      return true;
    }),

  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const taxi = await Taxi.findById(req.params.id);
    if (!taxi)
      return res.status(404).json({ error: 'Taxi not found.' });

    if (req.body.comfort && req.body.comfort !== taxi.comfort) {
      const shiftIds = await Shift.find({ taxi: taxi.id }).distinct('id');
      const usedInTrip = await Trip.exists({ shift: { $in: shiftIds } });
      if (usedInTrip)
        return res.status(403).json({ error: 'Cannot edit comfort level of a taxi that has made trips.' });
    }

    Object.assign(taxi, req.body);
    await taxi.save();
    res.status(200).json(taxi);
  })

];
