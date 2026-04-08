const express = require('express');
const records = require('../controllers/medicalRecordController');

const router = express.Router();

router.get('/', records.list);
router.get('/:id', records.getById);
router.post('/', records.create);
router.put('/:id', records.update);
router.delete('/:id', records.remove);

module.exports = router;
