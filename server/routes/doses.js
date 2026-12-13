const router = require('express').Router();
const Dose = require('../models/Dose');

// Dose history for the last 7 days, newest first
router.get('/', async (req, res, next) => {
  try {
    const since = new Date(Date.now() - 7 * 86400000);
    const doses = await Dose.find({ takenAt: { $gte: since } }).sort('-takenAt').populate('member', 'name');
    res.json(doses);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
