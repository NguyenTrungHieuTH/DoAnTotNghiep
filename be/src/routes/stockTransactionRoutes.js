const express = require('express');
const stock = require('../controllers/stockTransactionController');

const router = express.Router();

router.get('/', stock.list);
router.post('/', stock.create);

module.exports = router;
