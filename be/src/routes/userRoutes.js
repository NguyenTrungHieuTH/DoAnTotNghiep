const express = require('express');
const users = require('../controllers/userController');

const router = express.Router();

router.get('/', users.list);
router.get('/:id', users.getById);
router.post('/', users.create);
router.put('/:id', users.update);
router.delete('/:id', users.remove);

module.exports = router;
