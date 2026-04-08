const express = require('express');
const pets = require('../controllers/petController');

const router = express.Router();

router.get('/', pets.list);
router.get('/:id', pets.getById);
router.post('/', pets.create);
router.put('/:id', pets.update);
router.delete('/:id', pets.remove);

module.exports = router;
