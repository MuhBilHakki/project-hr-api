var express = require('express');
var router = express.Router();

const departmentRoutes = require("./departmentRoute");

// Register kan semua fitur route ke sub path endpoint
router.use('/departments', departmentRoutes);

module.exports = router;


/* GET home page. Tidak dipakai*/
// router.get('/', function(req, res, next) {
//   res.render('index', { title: 'Express' });
// });