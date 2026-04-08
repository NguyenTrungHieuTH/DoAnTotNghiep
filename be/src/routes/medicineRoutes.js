const express = require('express');
const medicines = require('../controllers/medicineController');

const router = express.Router();

router.get('/', medicines.list);
router.get('/:id', medicines.getById);
router.post('/', medicines.create);
router.put('/:id', medicines.update);
router.delete('/:id', medicines.remove);

module.exports = router;
