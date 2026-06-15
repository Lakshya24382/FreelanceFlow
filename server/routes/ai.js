const router = require('express').Router();
const auth = require('../middleware/auth');
const { draftEmail } = require('../controllers/aiController');

router.use(auth);
router.post('/draft-email', draftEmail);

module.exports = router;
