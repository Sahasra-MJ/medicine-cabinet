const router = require('express').Router();
const { alerts } = require('../controllers/medicineController');

router.get('/', alerts);

module.exports = router;
