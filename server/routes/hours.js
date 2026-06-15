const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/hourController');

router.use(auth);
router.get('/:projectId', c.getHours);
router.post('/:projectId', c.addHour);

module.exports = router;