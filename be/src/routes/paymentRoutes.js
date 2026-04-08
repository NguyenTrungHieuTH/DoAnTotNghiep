const express = require('express');
const payments = require('../controllers/paymentController');

const router = express.Router();

router.get('/', payments.list);
router.get('/:id', payments.getById);
router.post('/', payments.create);
router.put('/:id', payments.update);
router.delete('/:id', payments.remove);

module.exports = router;
