const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/clientController');

router.use(auth);
router.get('/', c.getClients);
router.post('/', c.createClient);
router.put('/:id', c.updateClient);
router.delete('/:id', c.deleteClient);

module.exports = router;