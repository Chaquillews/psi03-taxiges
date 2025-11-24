const express = require('express');
const router = express.Router();
const taxi_controller = require("../controllers/taxiController");
const driver_controller = require("../controllers/driverController");
const client_controller = require("../controllers/clientController");
const shift_controller = require("../controllers/shiftController");
const trip_controller = require('../controllers/tripController');
const db_controller = require('../controllers/databaseController');
const report_controller = require("../controllers/reportController");

/* GET home page */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Express' });
});

// Taxi routes
router.post("/taxis", taxi_controller.create_taxi);
router.get("/taxis/:id", taxi_controller.get_taxi);
router.get("/taxis", taxi_controller.list_taxis);
router.put("/taxis/:id", taxi_controller.update_taxi);
router.delete("/taxis/:id", taxi_controller.delete_taxi);

// Driver routes
router.post("/drivers/search", driver_controller.search_driver_by_nif);
router.post("/drivers", driver_controller.create_driver);
router.get("/drivers/:id", driver_controller.get_driver);
router.get("/drivers", driver_controller.list_drivers);
router.put('/drivers/:id', driver_controller.update_driver);
router.delete("/drivers/:id", driver_controller.delete_driver);

// Client routes
router.post("/clients/search", client_controller.search_client_by_nif);
router.post("/clients", client_controller.create_client);
router.get("/clients/:id", client_controller.get_client);
router.get("/clients", client_controller.list_clients);
router.delete("/clients/:id", client_controller.delete_client);

// Shift routes
router.post("/shifts", shift_controller.create_shift);
router.get("/shifts", shift_controller.get_all_shifts);
router.get("/shifts/available-taxis", shift_controller.get_available_taxis);
router.get("/shifts/driver/:driverId", shift_controller.get_shift_by_driver);
router.get("/shifts/:id", shift_controller.get_shift_by_id);

// Trip routes 
router.get("/trips", trip_controller.get_all_trips);
router.get("/trips/timeframe", trip_controller.get_trips_by_timeframe);
router.get("/trips/status", trip_controller.get_trips_by_status);
router.get("/trips/shift/:shiftId", trip_controller.get_trips_by_shift);
router.get("/trips/:id", trip_controller.get_trip);
router.post("/trips", trip_controller.create_trip);

// Trip lifecycle transitions
router.put("/trips/:id/accept", trip_controller.accept_trip);
router.put("/trips/:id/confirm", trip_controller.confirm_trip);
router.put("/trips/:id/start", trip_controller.start_trip);
router.put("/trips/:id/end", trip_controller.end_trip);
router.put("/trips/:id/cancel", trip_controller.cancel_trip);

// Report routes
router.get("/report/driver-summary", report_controller.driverSummary);
router.get("/report/taxi-summary", report_controller.taxiSummary);
router.get("/report/trips/drivers/:id", report_controller.tripsByDriver);
router.get("/report/trips/taxi/:id", report_controller.tripsByTaxi);

router.get("/reset_database", db_controller.reset_database);

// TODO refactor
const pricing_controller = require('../controllers/pricingController');
router.get("/pricing", pricing_controller.get_pricing);
router.post("/pricing", pricing_controller.set_pricing);

module.exports = router;