const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/projectController');

router.use(auth);
router.get('/:clientId', c.getProjects);
router.post('/:clientId', c.createProject);
router.put('/:id', c.updateProject);
router.delete('/:id', c.deleteProject);

module.exports = router;
