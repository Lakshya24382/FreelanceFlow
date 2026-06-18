const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/invoiceController');

router.use(auth);
router.get('/',                       c.getAllInvoices);
router.get('/:projectId/uninvoiced',  c.getUninvoicedSummary);
router.post('/:projectId',            c.generateInvoice);
router.get('/:projectId',             c.getInvoice);
router.patch('/:id',                  c.updateInvoice);
router.patch('/:id/status',           c.updateStatus);
router.delete('/:id',                 c.deleteInvoice);

module.exports = router;
