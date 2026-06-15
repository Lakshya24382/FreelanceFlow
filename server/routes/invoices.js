const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/invoiceController');

router.use(auth);
router.post('/:projectId', c.generateInvoice);
router.get('/:projectId', c.getInvoice);
router.patch('/:id/status', c.updateStatus);

module.exports = router;