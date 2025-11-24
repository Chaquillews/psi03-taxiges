const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");

const Taxi = require('../models/taxi');
const Person = require('../models/person');
const Driver = require('../models/driver');
const Client = require('../models/client');
const Shift = require('../models/shift');
const Trip = require('../models/trip');

exports.reset_database = asyncHandler(async (req, res, next) => {
  const collections = await mongoose.connection.db.listCollections().toArray();
  for (const collection of collections)
    await mongoose.connection.db.dropCollection(collection.name);

  const taxis = await Taxi.insertMany([
    { plate: "10-BA-10", year: 2007, brand: "Hyundai", model: "i30", comfort: "básico" },
    { plate: "20-20-BA", year: 2000, brand: "Volkswagen", model: "Golf", comfort: "básico" },
    { plate: "10-10-BA", year: 2003, brand: "Toyota", model: "Corolla", comfort: "básico" },
    { plate: "LU-30-XO", year: 2021, brand: "Volkswagen", model: "Polo", comfort: "luxuoso" },
    { plate: "LU-20-XO", year: 2024, brand: "Toyota", model: "Prius", comfort: "luxuoso" },
    { plate: "LU-10-XO", year: 2025, brand: "Hyundai", model: "Sonata", comfort: "luxuoso" }
  ]);

  const driversPeople = await Person.insertMany([
    { nif: 500500500, name: "Carolina", gender: "feminino" },
    { nif: 400400400, name: "Marta", gender: "feminino", },
    { nif: 300300300, name: "Carlos", gender: "masculino" },
    { nif: 200200200, name: "Paula", gender: "feminino" },
    { nif: 100100100, name: "Adriano", gender: "masculino" }
  ]);

  const drivers = await Driver.insertMany([
    {
      person: driversPeople[0].id,
      birthYear: 1990,
      license: 500,
      address: { street: "Rua José Falcão", door: "33", zipCode: "1170-192", locality: "Lisboa" },
    },
    {
      person: driversPeople[1].id,
      birthYear: 1990,
      license: 400,
      address: { street: "Rua José Falcão", door: "33", zipCode: "1170-192", locality: "Lisboa" }
    },
    {
      person: driversPeople[2].id,
      birthYear: 1990,
      license: 300,
      address: { street: "Rua José Falcão", door: "33", zipCode: "1170-192", locality: "Lisboa" }
    },
    {
      person: driversPeople[3].id,
      birthYear: 1990,
      license: 200,
      address: { street: "Rua José Falcão", door: "33", zipCode: "1170-192", locality: "Lisboa" }
    },
    {
      person: driversPeople[4].id,
      birthYear: 1990,
      license: 100,
      address: { street: "Rua José Falcão", door: "33", zipCode: "1170-192", locality: "Lisboa" }
    }
  ]);

  const clientsPeople = await Person.insertMany([
    { nif: 111111111, name: "Adriana", gender: "feminino" },
    { nif: 222222222, name: "Pedro", gender: "masculino" },
    { nif: 333333333, name: "Carla", gender: "feminino" },
    { nif: 444444444, name: "Manuel", gender: "masculino" },
    { nif: 555555555, name: "Gonçalo", gender: "masculino" }
  ]);

  const clients = await Client.insertMany([
    { person: clientsPeople[0].id },
    { person: clientsPeople[1].id },
    { person: clientsPeople[2].id },
    { person: clientsPeople[3].id },
    { person: clientsPeople[4].id }
  ]);

  const shifts = await Shift.insertMany([
    { driver: drivers[4].id, startTime: "2025-05-23T09:00:00.000Z", endTime: "2025-05-23T16:00:00.000Z", taxi: taxis[0].id },
    { driver: drivers[4].id, startTime: "2025-05-22T09:00:00.000Z", endTime: "2025-05-22T16:00:00.000Z", taxi: taxis[0].id },
    { driver: drivers[4].id, startTime: "2025-05-20T09:00:00.000Z", endTime: "2025-05-20T16:00:00.000Z", taxi: taxis[0].id },
    { driver: drivers[4].id, startTime: "2025-05-24T07:00:00.000Z", endTime: "2025-05-24T12:00:00.000Z", taxi: taxis[3].id },
    { driver: drivers[3].id, startTime: "2025-05-20T09:00:00.000Z", endTime: "2025-05-20T16:00:00.000Z", taxi: taxis[5].id },
    { driver: drivers[3].id, startTime: "2025-05-23T09:00:00.000Z", endTime: "2025-05-23T16:00:00.000Z", taxi: taxis[5].id },
    { driver: drivers[3].id, startTime: "2025-05-25T09:00:00.000Z", endTime: "2025-05-25T16:00:00.000Z", taxi: taxis[5].id },
    { driver: drivers[2].id, startTime: "2025-05-23T08:00:00.000Z", endTime: "2025-05-23T16:00:00.000Z", taxi: taxis[3].id }
  ]);

  const manualShifts = await Shift.insertMany([
    // === 29 May 2025 ===
    { driver: drivers[0]._id, startTime: new Date("2025-05-29T00:00:00Z"), endTime: new Date("2025-05-29T08:00:00Z"), taxi: taxis[0]._id },
    { driver: drivers[1]._id, startTime: new Date("2025-05-29T08:00:00Z"), endTime: new Date("2025-05-29T16:00:00Z"), taxi: taxis[1]._id },
    { driver: drivers[2]._id, startTime: new Date("2025-05-29T16:00:00Z"), endTime: new Date("2025-05-30T00:00:00Z"), taxi: taxis[2]._id },
    // Overlapping
    { driver: drivers[3]._id, startTime: new Date("2025-05-29T04:00:00Z"), endTime: new Date("2025-05-29T12:00:00Z"), taxi: taxis[3]._id },
    { driver: drivers[4]._id, startTime: new Date("2025-05-29T14:00:00Z"), endTime: new Date("2025-05-29T22:00:00Z"), taxi: taxis[4]._id },

    // === 30 May 2025 ===
    { driver: drivers[3]._id, startTime: new Date("2025-05-30T00:00:00Z"), endTime: new Date("2025-05-30T08:00:00Z"), taxi: taxis[3]._id },
    { driver: drivers[4]._id, startTime: new Date("2025-05-30T08:00:00Z"), endTime: new Date("2025-05-30T16:00:00Z"), taxi: taxis[4]._id },
    { driver: drivers[0]._id, startTime: new Date("2025-05-30T16:00:00Z"), endTime: new Date("2025-05-31T00:00:00Z"), taxi: taxis[5]._id },
    // Overlapping
    { driver: drivers[1]._id, startTime: new Date("2025-05-30T02:00:00Z"), endTime: new Date("2025-05-30T10:00:00Z"), taxi: taxis[0]._id },
    { driver: drivers[2]._id, startTime: new Date("2025-05-30T12:00:00Z"), endTime: new Date("2025-05-30T20:00:00Z"), taxi: taxis[1]._id },

    // === 31 May 2025 ===
    { driver: drivers[1]._id, startTime: new Date("2025-05-31T00:00:00Z"), endTime: new Date("2025-05-31T08:00:00Z"), taxi: taxis[0]._id },
    { driver: drivers[2]._id, startTime: new Date("2025-05-31T08:00:00Z"), endTime: new Date("2025-05-31T16:00:00Z"), taxi: taxis[1]._id },
    { driver: drivers[3]._id, startTime: new Date("2025-05-31T16:00:00Z"), endTime: new Date("2025-06-01T00:00:00Z"), taxi: taxis[2]._id },
    // Overlapping
    { driver: drivers[4]._id, startTime: new Date("2025-05-31T06:00:00Z"), endTime: new Date("2025-05-31T14:00:00Z"), taxi: taxis[3]._id },
    { driver: drivers[0]._id, startTime: new Date("2025-05-31T12:00:00Z"), endTime: new Date("2025-05-31T20:00:00Z"), taxi: taxis[4]._id }
  ]);


  const trips = await Trip.insertMany([
    {
      statusCode: 0,
      client: clients[0].id,
      comfort: "luxuoso",
      passengerCount: 2,
      origin: { street: "Rua Nova de São Mamede", door: "19", zipCode: "1250-172", locality: "Lisboa" },
      destination: { street: "Rua Áurea", door: "12", zipCode: "1100-060", locality: "Lisboa" },
    },
    {
      statusCode: 0,
      client: clients[1].id,
      comfort: "luxuoso",
      passengerCount: 3,
      origin: { street: "R. António Luís Inácio", door: "45", zipCode: "1900-310", locality: "Lisboa" },
      destination: { street: "Tv. Beirolas", door: "3", zipCode: "1800-316", locality: "Lisboa" },
    },
    {
      statusCode: 0,
      client: clients[2].id,
      comfort: "básico",
      passengerCount: 1,
      origin: { street: "R. Ten. Ferreira Durão", door: "45", zipCode: "1350-100", locality: "Lisboa" },
      destination: { street: "Tv. do Chafariz das Terras", door: "15", zipCode: "1200-758", locality: "Lisboa" }
    },
    {
      statusCode: 0,
      client: clients[3].id,
      comfort: "básico",
      passengerCount: 2,
      origin: { street: "R. Fausto Guedes Teixeira", door: "15", zipCode: "1700-072", locality: "Lisboa" },
      destination: { street: "R. Acácio de Paiva", door: "9", zipCode: "1700-005", locality: "Lisboa" }
    },
    {
      statusCode: 0,
      client: clients[4].id,
      comfort: "luxuoso",
      passengerCount: 2,
      origin: { street: "Avenida Professor Gama Pinto", door: "1", zipCode: "1649-028", locality: "Lisboa" },
      destination: { street: "Rua Nova de São Mamede", door: "19", zipCode: "1250-172", locality: "Lisboa" }
    }
  ]);

  const finishedTrips = await Trip.insertMany([
    {
      statusCode: 5,
      client: clients[0].id,
      comfort: "básico",
      passengerCount: 1,
      origin: { street: "Av. da Liberdade", door: "240", zipCode: "1250-148", locality: "Lisboa" },
      destination: { street: "R. do Ouro", door: "130", zipCode: "1100-060", locality: "Lisboa" },
      shift: shifts[0].id,
      startTime: new Date("2025-05-23T10:00:00.000Z"),
      endTime: new Date("2025-05-23T10:25:00.000Z"),
      distance: 6.2,
      price: 8.5
    },
    {
      statusCode: 5,
      client: clients[1].id,
      comfort: "luxuoso",
      passengerCount: 2,
      origin: { street: "R. Castilho", door: "3", zipCode: "1250-066", locality: "Lisboa" },
      destination: { street: "Av. da República", door: "100", zipCode: "1050-191", locality: "Lisboa" },
      shift: shifts[0].id,
      startTime: new Date("2025-05-23T11:00:00.000Z"),
      endTime: new Date("2025-05-23T11:30:00.000Z"),
      distance: 4.8,
      price: 10.0
    },
    {
      statusCode: 5,
      client: clients[2].id,
      comfort: "básico",
      passengerCount: 1,
      origin: { street: "R. Ten. Ferreira Durão", door: "45", zipCode: "1350-100", locality: "Lisboa" },
      destination: { street: "R. de São Bento", door: "26", zipCode: "1200-821", locality: "Lisboa" },
      shift: shifts[0].id,
      startTime: new Date("2025-05-23T13:00:00.000Z"),
      endTime: new Date("2025-05-23T13:20:00.000Z"),
      distance: 2.7,
      price: 5.5
    },
    {
      statusCode: 5,
      client: clients[3].id,
      comfort: "luxuoso",
      passengerCount: 3,
      origin: { street: "R. Morais Soares", door: "72", zipCode: "1900-346", locality: "Lisboa" },
      destination: { street: "R. do Carmo", door: "18", zipCode: "1200-094", locality: "Lisboa" },
      shift: shifts[1].id,
      startTime: new Date("2025-05-22T13:00:00.000Z"),
      endTime: new Date("2025-05-22T13:40:00.000Z"),
      distance: 5.4,
      price: 9.8
    },
    {
      statusCode: 5,
      client: clients[4].id,
      comfort: "luxuoso",
      passengerCount: 1,
      origin: { street: "Av. Prof. Gama Pinto", door: "1", zipCode: "1649-028", locality: "Lisboa" },
      destination: { street: "R. Nova de São Mamede", door: "19", zipCode: "1250-172", locality: "Lisboa" },
      shift: shifts[2].id,
      startTime: new Date("2025-05-20T09:30:00.000Z"),
      endTime: new Date("2025-05-20T10:00:00.000Z"),
      distance: 5.0,
      price: 11.0
    },
    {
      statusCode: 5,
      client: clients[0].id,
      comfort: "básico",
      passengerCount: 2,
      origin: { street: "R. do Século", door: "50", zipCode: "1200-435", locality: "Lisboa" },
      destination: { street: "Av. de Roma", door: "18", zipCode: "1000-265", locality: "Lisboa" },
      shift: shifts[4].id,
      startTime: new Date("2025-05-20T10:15:00.000Z"),
      endTime: new Date("2025-05-20T10:45:00.000Z"),
      distance: 6.5,
      price: 9.0
    },
    {
      statusCode: 5,
      client: clients[1].id,
      comfort: "luxuoso",
      passengerCount: 2,
      origin: { street: "Tv. Beirolas", door: "3", zipCode: "1800-316", locality: "Lisboa" },
      destination: { street: "R. António Luís Inácio", door: "45", zipCode: "1900-310", locality: "Lisboa" },
      shift: shifts[4].id,
      startTime: new Date("2025-05-20T14:30:00.000Z"),
      endTime: new Date("2025-05-20T15:00:00.000Z"),
      distance: 3.8,
      price: 7.5
    },
    {
      statusCode: 5,
      client: clients[2].id,
      comfort: "básico",
      passengerCount: 1,
      origin: { street: "R. do Instituto Industrial", door: "23", zipCode: "1200-225", locality: "Lisboa" },
      destination: { street: "R. de São Paulo", door: "98", zipCode: "1200-428", locality: "Lisboa" },
      shift: shifts[4].id,
      startTime: new Date("2025-05-20T15:00:00.000Z"),
      endTime: new Date("2025-05-20T15:20:00.000Z"),
      distance: 2.0,
      price: 4.0
    },
    {
      statusCode: 5,
      client: clients[3].id,
      comfort: "luxuoso",
      passengerCount: 2,
      origin: { street: "Praça do Comércio", door: "1", zipCode: "1100-148", locality: "Lisboa" },
      destination: { street: "Av. Almirante Reis", door: "100", zipCode: "1150-020", locality: "Lisboa" },
      shift: shifts[6].id,
      startTime: new Date("2025-05-25T11:00:00.000Z"),
      endTime: new Date("2025-05-25T11:35:00.000Z"),
      distance: 4.5,
      price: 10.3
    },
    {
      statusCode: 5,
      client: clients[4].id,
      comfort: "luxuoso",
      passengerCount: 1,
      origin: { street: "Rua Áurea", door: "12", zipCode: "1100-060", locality: "Lisboa" },
      destination: { street: "R. da Prata", door: "24", zipCode: "1100-415", locality: "Lisboa" },
      shift: shifts[6].id,
      startTime: new Date("2025-05-25T12:00:00.000Z"),
      endTime: new Date("2025-05-25T12:20:00.000Z"),
      distance: 2.2,
      price: 6.0
    }
  ]);

  const moreTrips = await Trip.insertMany([
    // === Shift 0 ===
    {
      shift: manualShifts[0]._id,
      driver: drivers[0]._id,
      taxi: taxis[0]._id,
      statusCode: 5,
      client: clients[0]._id,
      comfort: "básico",
      passengerCount: 2,
      origin: { street: "Rua do Comércio", door: "12", zipCode: "1100-150", locality: "Lisboa" },
      destination: { street: "Avenida da Liberdade", door: "100", zipCode: "1250-140", locality: "Lisboa" },
      startTime: new Date("2025-05-29T01:00:00Z"),
      endTime: new Date("2025-05-29T01:40:00Z"),
      distance: 5.0,
      price: 10.50
    },
    {
      shift: manualShifts[0]._id,
      driver: drivers[0]._id,
      taxi: taxis[0]._id,
      statusCode: 5,
      client: clients[1]._id,
      comfort: "luxuoso",
      passengerCount: 1,
      origin: { street: "Rua Garrett", door: "5", zipCode: "1200-203", locality: "Lisboa" },
      destination: { street: "Campo Pequeno", door: "90", zipCode: "1000-082", locality: "Lisboa" },
      startTime: new Date("2025-05-29T02:30:00Z"),
      endTime: new Date("2025-05-29T03:00:00Z"),
      distance: 4.0,
      price: 12.00
    },

    // === Shift 1 ===
    {
      shift: manualShifts[1]._id,
      driver: drivers[1]._id,
      taxi: taxis[1]._id,
      statusCode: 5,
      client: clients[2]._id,
      comfort: "básico",
      passengerCount: 3,
      origin: { street: "Rua da Palma", door: "10", zipCode: "1100-390", locality: "Lisboa" },
      destination: { street: "Rua de São Bento", door: "24", zipCode: "1200-821", locality: "Lisboa" },
      startTime: new Date("2025-05-29T09:15:00Z"),
      endTime: new Date("2025-05-29T09:45:00Z"),
      distance: 3.8,
      price: 9.20
    },
    {
      shift: manualShifts[1]._id,
      driver: drivers[1]._id,
      taxi: taxis[1]._id,
      statusCode: 5,
      client: clients[3]._id,
      comfort: "básico",
      passengerCount: 1,
      origin: { street: "Avenida Almirante Reis", door: "55", zipCode: "1150-012", locality: "Lisboa" },
      destination: { street: "Praça da Alegria", door: "7", zipCode: "1250-096", locality: "Lisboa" },
      startTime: new Date("2025-05-29T14:00:00Z"),
      endTime: new Date("2025-05-29T14:25:00Z"),
      distance: 2.5,
      price: 6.00
    },

    // === Shift 2 ===
    {
      shift: manualShifts[2]._id,
      driver: drivers[2]._id,
      taxi: taxis[2]._id,
      statusCode: 5,
      client: clients[4]._id,
      comfort: "luxuoso",
      passengerCount: 2,
      origin: { street: "Rua do Século", door: "31", zipCode: "1200-437", locality: "Lisboa" },
      destination: { street: "Rua Castilho", door: "80", zipCode: "1250-071", locality: "Lisboa" },
      startTime: new Date("2025-05-29T17:10:00Z"),
      endTime: new Date("2025-05-29T17:45:00Z"),
      distance: 4.7,
      price: 11.30
    },
    {
      shift: manualShifts[2]._id,
      driver: drivers[2]._id,
      taxi: taxis[2]._id,
      statusCode: 5,
      client: clients[0]._id,
      comfort: "básico",
      passengerCount: 1,
      origin: { street: "Rua dos Fanqueiros", door: "20", zipCode: "1100-232", locality: "Lisboa" },
      destination: { street: "Rua de São Paulo", door: "15", zipCode: "1200-428", locality: "Lisboa" },
      startTime: new Date("2025-05-29T20:15:00Z"),
      endTime: new Date("2025-05-29T20:40:00Z"),
      distance: 3.2,
      price: 7.20
    },

    // === Shift 3 (overlap with 0 & 1) ===
    {
      shift: manualShifts[3]._id,
      driver: drivers[3]._id,
      taxi: taxis[3]._id,
      statusCode: 5,
      client: clients[1]._id,
      comfort: "básico",
      passengerCount: 1,
      origin: { street: "Rua da Misericórdia", door: "88", zipCode: "1200-273", locality: "Lisboa" },
      destination: { street: "Rua do Ouro", door: "23", zipCode: "1100-061", locality: "Lisboa" },
      startTime: new Date("2025-05-29T05:00:00Z"),
      endTime: new Date("2025-05-29T05:20:00Z"),
      distance: 2.2,
      price: 5.00
    },

    // === Shift 4 (overlap with 1 & 2) ===
    {
      shift: manualShifts[4]._id,
      driver: drivers[4]._id,
      taxi: taxis[4]._id,
      statusCode: 5,
      client: clients[2]._id,
      comfort: "básico",
      passengerCount: 4,
      origin: { street: "Rua do Arsenal", door: "42", zipCode: "1100-038", locality: "Lisboa" },
      destination: { street: "Rua dos Anjos", door: "60", zipCode: "1150-039", locality: "Lisboa" },
      startTime: new Date("2025-05-29T13:30:00Z"),
      endTime: new Date("2025-05-29T14:05:00Z"),
      distance: 3.6,
      price: 8.60
    },

    // === Shift 5 (overlap with 2) ===
    {
      shift: manualShifts[5]._id,
      driver: drivers[0]._id,
      taxi: taxis[5]._id,
      statusCode: 5,
      client: clients[3]._id,
      comfort: "luxuoso",
      passengerCount: 2,
      origin: { street: "Rua do Alecrim", door: "3", zipCode: "1200-014", locality: "Lisboa" },
      destination: { street: "Avenida Infante Santo", door: "67", zipCode: "1350-177", locality: "Lisboa" },
      startTime: new Date("2025-05-29T22:30:00Z"),
      endTime: new Date("2025-05-29T23:00:00Z"),
      distance: 4.1,
      price: 10.00
    }
  ]);


  res.status(200).json({ message: "Database reset and seeded successfully." });
});
