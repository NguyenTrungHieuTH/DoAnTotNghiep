const express = require('express');
const services = require('../controllers/serviceController');

const router = express.Router();

router.get('/', services.list);
router.get('/:id', services.getById);
router.post('/', services.create);
router.put('/:id', services.update);
router.delete('/:id', services.remove);

module.exports = router;
