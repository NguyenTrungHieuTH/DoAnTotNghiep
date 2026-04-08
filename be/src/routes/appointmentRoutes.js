const express = require('express');
const appointments = require('../controllers/appointmentController');

const router = express.Router();

router.get('/', appointments.list);
router.get('/:id', appointments.getById);
router.post('/', appointments.create);
router.put('/:id', appointments.update);
router.delete('/:id', appointments.remove);

module.exports = router;
