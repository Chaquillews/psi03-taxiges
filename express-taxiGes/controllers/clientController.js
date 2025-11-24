const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, validationResult } = require("express-validator");
const Client = require("../models/client");
const Person = require("../models/person");

exports.list_clients = asyncHandler(async (req, res, next) => {
  const clients = await Client.find().populate("person").exec();
  res.status(200).json(clients);
});

exports.get_client = asyncHandler(async (req, res, next) => {
  const id = req.params.id;

  // Validate ID format before querying the database
  if (!mongoose.isValidObjectId(id))
    return res.status(400).json({ error: "Invalid client ID format." });

  const client = await Client.findById(id).populate("person").exec();
  if (!client)
    return res.status(404).json({ error: "Client not found." });

  res.status(200).json(client);
});

exports.search_client_by_nif = [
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
      return res.status(404).json({ error: "Client not found." });

    const client = await Client.findOne({ person: person._id }).populate("person");
    if (!client)
      return res.status(404).json({ error: "Client not found." });

    res.status(200).json(client);
  })
];

exports.create_client = [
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

  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { name, gender, nif } = req.body;

    // Check if the person already exists
    let person = await Person.findOne({ nif });
    if (!person)
      person = await Person.create({ name, gender, nif });

    // Check if the client already exists
    const existingClient = await Client.findOne({ person: person._id });
    if (existingClient)
      return res.status(409).json({ error: "Client already exists with this NIF." });

    // Create and save the new client
    const newClient = new Client({ person: person._id });
    await newClient.save();
    await newClient.populate("person");
    res.status(201).json(newClient);
  })
];

exports.delete_client = asyncHandler(async (req, res, next) => {
  const id = req.params.id;

  const deletedClient = await Client.findByIdAndDelete(id);
  if (!deletedClient)
    return res.status(404).json({ error: 'Client not found.' });

  res.status(200).json({ message: 'Client deleted successfully.' });
});