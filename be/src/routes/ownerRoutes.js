const express = require('express');
const owners = require('../controllers/ownerController');

const router = express.Router();

router.get('/', owners.list);
router.get('/:id', owners.getById);
router.post('/', owners.create);
router.put('/:id', owners.update);
router.delete('/:id', owners.remove);

module.exports = router;
