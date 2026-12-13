const router = require('express').Router();
const c = require('../controllers/medicineController');

// fixed paths first so "/search" is not read as an :id
router.get('/search', c.search);
router.get('/check', c.check);
router.route('/').get(c.list).post(c.create);
router.post('/:id/dose', c.logDose);
router.route('/:id').get(c.getOne).put(c.update).delete(c.remove);

module.exports = router;
