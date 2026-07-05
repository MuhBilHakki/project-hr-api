// 1. Core & Third-Party Modules
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");

// 2. Middlewares & Utilities
const { getConnection } = require("./src/utils/db");
const { globalErrorHandler } = require("./src/middlewares/errorHandler");
const { globalResponseHandler } = require("./src/utils/response");

// 3. Controllers, Routes & Configurations
const departmentController = require("./src/controllers/departmentController");
const regionsController = require("./src/controllers/regionsController"); // Challenge
const regionController = require("./src/controllers/regionController");
const countriesController = require("./src/controllers/countriesController");
const appConfig = require("./src/config/appConfig");
const routes = require("./routes/index");
const usersRouter = require("./routes/users");
const app = express();

// ----- Middleware Global Bawaan -----------------------
app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Node akan mencari folder alamat path yg dipublish (public folder)
app.use(express.static(path.join(__dirname, "public")));

// --- Health check -------------------------
app.get("/health", (req, res) => {
  reson({
    success: true,
    statusCode: 200,
    message: "Server is running",
    env: appConfig.env,
    timestamp: new Date().toISOString(),
  });
});

// ----------- API Routes & Injectors ----------------
// injection res.success & res.error sebelum routing
app.use(globalResponseHandler);

// contoh simple routing bawaan, bisa dihapus
app.use(appConfig.api.prefix, routes);
app.use(`${appConfig.api.prefix}/users`, usersRouter);

// routing deparments.
app.get(`${appConfig.api.prefix}/departments`, departmentController.findAll);
app.get(
  `${appConfig.api.prefix}/departments/:id`,
  departmentController.findById,
);
app.post(`${appConfig.api.prefix}/departments`, departmentController.create);
app.put(`${appConfig.api.prefix}/departments/:id`, departmentController.update);
app.delete(
  `${appConfig.api.prefix}/departments/:id`,
  departmentController.remove,
);

// Routing Regions Day02
app.get(`${appConfig.api.prefix}/regions/countries`, regionController.getRegionsWithCountries);
app.post(`${appConfig.api.prefix}/regions/countries`, regionController.createCountries);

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

// ----------- Database Connection & Start Server ----------------
const startServer = async () => {
  try {
    // Test koneksi ke Oracle DB sebelum running server Express
    console.log("Connecting to Oracle Database...");
    const testConn = await getConnection();
    await testConn.close(); // Langsung tutup jika koneksi sukses
    console.log("Connection to OracleDB Succeed");

    // open port jika database udah aman terkoneksi
    app.listen(appConfig.port, () => {
      console.log(`Server running on http://localhost:${appConfig.port}
[Mode: ${appConfig.env}]`);
    });
  } catch (error) {
    console.error("Error when trying connect to db:", error.message);
    process.exit(1); // Shutdown aplikasi jika db gagal konek
  }
};


// init server
startServer();
module.exports = app;
