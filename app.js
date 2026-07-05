// 1. Core & Third-Party Modules
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const cors = require("cors");

// 2. Middlewares & Utilities
const { getConnection } = require("./src/utils/db");
const { globalErrorHandler } = require("./src/middlewares/errorHandler");
const { globalResponseHandler } = require("./src/utils/response");
const {validateBody} = require('./src/middlewares/validateMiddleware');

// call Subrouter
const indexRouter = require('./src/routes/index')

// 3. Controllers, Routes & Configurations
const departmentController = require("./src/controllers/departmentController");
const regionsController = require("./src/controllers/regionsController"); // Challenge
const regionController = require("./src/controllers/regionController");
const countriesController = require("./src/controllers/countriesController");
const {createDepartmentSchema} = require("./src/validation/departmentValidation");
const {createRegionCountriesSchema} = require("./src/validation/regionValidation");
const appConfig = require("./src/config/appConfig");
const routes = require("./src/routes/index");
const usersRouter = require("./src/routes/users");
const app = express();

// Untuk Security agar cors dapat diakses oleh luar tetapi di filter atau seleksi kan agar tidak bentrok
const corsOptions = {
    // Masukkan daftar domain/URL frontend yang boleh mengakses API ini
    origin: [
        'http://localhost:5000',      // Aplikasi flutter/react/vue
        'http://127.0.0.1:5500',      // Live Server VS Code
        'https://hr-code.com'  // Domain production
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE'], // Method HTTP yang diizinkan
    allowedHeaders: ['Content-Type', 'Authorization'], // Header yang diizinkan
    optionsSuccessStatus: 200 // Untuk kompatibilitas browser lama
};

app.use(cors(corsOptions));

// ----- Middleware Global Bawaan -----------------------
app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Node akan mencari folder alamat path yg dipublish (public folder)
app.use(express.static(path.join(__dirname, "public")));

// --- Health check -------(iNI JUGA BISA DIHAPUS)------------------
// app.get("/health", (req, res) => {
//   reson({
//     success: true,
//     statusCode: 200,
//     message: "Server is running",
//     env: appConfig.env,
//     timestamp: new Date().toISOString(),
//   });
// });

// ----------- API Routes & Injectors ----------------
// injection res.success & res.error sebelum routing
app.use(globalResponseHandler);

// CALL GLOBAL ROUTES
app.use(appConfig.api.prefix, indexRouter);

// Routing Regions Day02
app.get(`${appConfig.api.prefix}/regions/countries`, regionController.getRegionsWithCountries);
// app.post(`${appConfig.api.prefix}/regions/countries`, regionController.createCountries);
// DAY 03
app.post(`${appConfig.api.prefix}/regions/countries`, validateBody(createRegionCountriesSchema) , regionController.createCountries); 


// Routing Regions Challenge
app.get(`${appConfig.api.prefix}/regions`, regionsController.findAll);
app.get(`${appConfig.api.prefix}/regions/:id`, regionsController.findById);
app.post(`${appConfig.api.prefix}/regions`, regionsController.create);
app.put(`${appConfig.api.prefix}/regions/:id`, regionsController.update);
app.delete(`${appConfig.api.prefix}/regions/:id`, regionsController.delete);

// Routing Countries Challenge
app.get(`${appConfig.api.prefix}/countries`, countriesController.findAll);
app.get(`${appConfig.api.prefix}/countries/:id`, countriesController.findById);
app.post(`${appConfig.api.prefix}/countries`, countriesController.create);
app.put(`${appConfig.api.prefix}/countries/:id`, countriesController.update);
app.delete(`${appConfig.api.prefix}/countries/:id`, countriesController.delete);

// inject paling bawah setelah routing: Global Error Handler dipanggil setelah semua rute gagal match
app.use(globalErrorHandler);


module.exports = app;
